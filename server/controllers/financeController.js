const prisma = require('../lib/prisma');
const { success, error: errorResponse } = require('../utils/response');

/**
 * Finansal Kayıtların (Faturaların) Yönetimi
 * 
 * @description Şirketin nakit akışını, taksitli satışlarını ve 
 * tahsilat performansını yöneten merkezi kontrolcü.
 */
exports.getInvoices = async (req, res, next) => {
    try {
        const where = {};
        if (req.user && req.user.role === 'customer' && req.user.customerId) {
            where.customerId = req.user.customerId;
        }

        const invoices = await prisma.invoice.findMany({
            where,
            include: {
                customer: {
                    select: { companyName: true }
                },
                project: {
                    select: { name: true }
                }
            },
            orderBy: { dueDate: 'asc' }
        });
        res.json(success(invoices));
    } catch (error) {
        next(error);
    }
};

exports.createInvoice = async (req, res, next) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json(errorResponse('Yetkisiz işlem'));
        }
        const { customerId, projectId, amount, dueDate, installmentNo, totalInstallments, description } = req.body;

        const invoice = await prisma.invoice.create({
            data: {
                customerId: parseInt(customerId),
                projectId: projectId ? parseInt(projectId) : null,
                amount: parseFloat(amount),
                dueDate: new Date(dueDate),
                installmentNo: installmentNo ? parseInt(installmentNo) : 1,
                totalInstallments: totalInstallments ? parseInt(totalInstallments) : 1,
                description,
                status: 'PENDING',
                isPaid: false
            }
        });
        res.status(201).json(success(invoice, 'Fatura başarıyla oluşturuldu'));
    } catch (error) {
        next(error);
    }
};

exports.deleteInvoice = async (req, res, next) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json(errorResponse('Yetkisiz işlem'));
        }
        const { id } = req.params;
        await prisma.invoice.delete({ where: { id: parseInt(id) } });
        res.json(success(null, 'Fatura silindi'));
    } catch (error) {
        next(error);
    }
};

exports.updateInvoiceStatus = async (req, res, next) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json(errorResponse('Yetkisiz işlem'));
        }
        const { id } = req.params;
        const { isPaid, status } = req.body;

        const currentInvoice = await prisma.invoice.findUnique({
            where: { id: parseInt(id) }
        });

        if (!currentInvoice) return res.status(404).json(errorResponse('Fatura bulunamadı'));

        const updates = {
            isPaid: isPaid !== undefined ? isPaid : undefined,
            status: status || (isPaid ? 'PAID' : 'PENDING')
        };

        // Auto-update paidAmount to Sync with Status
        if (isPaid === true) {
            updates.paidAmount = currentInvoice.amount;
        } else if (isPaid === false) {
            updates.paidAmount = 0;
        }

        const invoice = await prisma.invoice.update({
            where: { id: parseInt(id) },
            data: updates
        });
        res.json(success(invoice, 'Fatura güncellendi'));
    } catch (error) {
        next(error);
    }
};

exports.addPayment = async (req, res, next) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json(errorResponse('Yetkisiz işlem'));
        }
        const { id } = req.params; // Invoice ID
        const { amount, date, method, note } = req.body;

        const payAmount = parseFloat(amount);
        if (payAmount <= 0) return res.status(400).json(errorResponse('Geçersiz tutar'));

        // 1. Get current invoice
        const invoice = await prisma.invoice.findUnique({ where: { id: parseInt(id) } });
        if (!invoice) return res.status(404).json(errorResponse('Fatura bulunamadı'));

        // 2. Create Payment
        await prisma.payment.create({
            data: {
                amount: payAmount,
                date: date ? new Date(date) : new Date(),
                method,
                note,
                invoiceId: parseInt(id)
            }
        });

        // 3. Update Invoice Status
        const newPaidAmount = (invoice.paidAmount || 0) + payAmount;
        const remaining = invoice.amount - newPaidAmount;
        const isFullyPaid = remaining <= 0.1; // Tolerance for float

        const updatedInvoice = await prisma.invoice.update({
            where: { id: parseInt(id) },
            data: {
                paidAmount: newPaidAmount,
                isPaid: isFullyPaid,
                status: isFullyPaid ? 'PAID' : 'PARTIAL'
            }
        });

        // 4. Log Activity
        await prisma.activityLog.create({
            data: {
                action: 'PAYMENT_RECEIVED',
                details: `Fatura #${id} için ${payAmount} TL ödeme alındı. (${method || 'Belirtilmedi'})`,
                entity: 'FINANCE',
                userId: req.user.id,
                projectId: invoice.projectId
            }
        });

        res.json(success(updatedInvoice, 'Ödeme başarıyla işlendi'));
    } catch (error) {
        next(error);
    }
};

/**
 * Finansal İstatistikleri ve Trendleri Hesaplar.
 * 
 * @description Dashboard grafiklerini besleyen ana fonksiyondur. 
 * Son 6 aylık "Satışlar" (Sales) ve "Tahsilatlar" (Collected) verilerini üretir.
 * 
 * @logic 
 * - Satışlar: Faturanın oluşturulma tarihine (createdAt) göre gruplanır.
 * - Tahsilatlar: Ödenmiş (isPaid: true) faturaların vade tarihine (dueDate) göre gruplanır.
 * Bu ayrım, "Hakediş" ile "Nakit Akışı" arasındaki farkı görmeyi sağlar.
 */
exports.getStats = async (req, res) => {
    try {
        const where = { isPaid: true };
        const pendingWhere = { isPaid: false };
        const allWhere = {};

        if (req.user && req.user.role === 'customer' && req.user.customerId) {
            where.customerId = req.user.customerId;
            pendingWhere.customerId = req.user.customerId;
            allWhere.customerId = req.user.customerId;
        }

        // Fetching all invoices to calculate revenue robustly in JS
        // This handles cases where isPaid=true but paidAmount=0 (Legacy/Inconsistent Data)
        const allInvoices = await prisma.invoice.findMany({
            where: allWhere,
            select: {
                amount: true,
                paidAmount: true,
                isPaid: true
            }
        });

        let totalRevenue = 0;
        let totalInvoiced = 0;

        let pendingCount = 0;

        for (const inv of allInvoices) {
            const amount = Number(inv.amount || 0);
            totalInvoiced += amount;

            if (inv.isPaid) {
                totalRevenue += amount; // If marked paid, count full amount
            } else {
                totalRevenue += Number(inv.paidAmount || 0); // Else count partial
                pendingCount++;
            }
        }

        const pendingCollection = totalInvoiced - totalRevenue;

        const totalIncome = { _sum: { amount: totalRevenue } };
        const pending = { _sum: { amount: pendingCollection }, _count: pendingCount };

        // Monthly Trend (Last 6 Months)

        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
        sixMonthsAgo.setDate(1);

        const allRecentInvoices = await prisma.invoice.findMany({
            where: {
                ...allWhere,
                createdAt: { gte: sixMonthsAgo }
            },
            select: {
                amount: true,
                paidAmount: true,
                isPaid: true,
                createdAt: true,
                dueDate: true
            }
        });

        const monthlyStats = [];
        const monthNames = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

        for (let i = 0; i < 6; i++) {
            const d = new Date();
            d.setMonth(d.getMonth() - (5 - i));
            const monthIndex = d.getMonth();
            const year = d.getFullYear();

            const monthName = monthNames[monthIndex];

            // Sales are counted by creation date, Collected are counted by either creation or due date if isPaid
            const salesInMonth = allRecentInvoices.filter(inv => {
                const invDate = new Date(inv.createdAt);
                return invDate.getMonth() === monthIndex && invDate.getFullYear() === year;
            });

            const collectionInMonth = allRecentInvoices.filter(inv => {
                if ((inv.paidAmount || 0) <= 0) return false;
                const dateToUse = inv.dueDate ? new Date(inv.dueDate) : new Date(inv.createdAt);
                return dateToUse.getMonth() === monthIndex && dateToUse.getFullYear() === year;
            });

            const sales = salesInMonth.reduce((sum, inv) => sum + inv.amount, 0);
            const collected = collectionInMonth.reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);

            monthlyStats.push({
                name: monthName,
                sales,
                collected
            });
        }

        // Assuming monthlyRevenue is the sales for the current month from monthlyStats
        const currentMonthSales = monthlyStats.length > 0 ? monthlyStats[monthlyStats.length - 1].sales : 0;

        const currentMonthTarget = 1000000; // Hardcoded target
        const monthlyTargetProgress = Math.min(Math.round((currentMonthSales / currentMonthTarget) * 100), 100);

        let totalBenefits = 0;
        if (req.user.role === 'customer') {
            const customerId = req.user.customerId;
            if (customerId) {
                const benefits = await prisma.project.aggregate({
                    where: { customerId: customerId, status: { not: 'CANCELLED' } },
                    _sum: { estimatedBenefit: true }
                });
                totalBenefits = benefits._sum.estimatedBenefit || 0;
            }
        }

        res.json(success({
            totalRevenue: totalIncome._sum.amount || 0, // Renamed totalIncome to totalRevenue
            pendingCollection: pending._sum.amount || 0, // Renamed pendingAmount to pendingCollection
            pendingCount: pending._count, // Kept as _count, assuming it's count of records
            monthlyRevenue: currentMonthSales, // Added monthlyRevenue based on current month's sales
            monthlyTarget: currentMonthTarget,
            monthlyTargetProgress,
            totalBenefits,
            monthlyStats // Kept monthlyStats as it was calculated
        }));
    } catch (error) {
        next(error);
    }
};

exports.uploadInvoicePDF = async (req, res, next) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json(errorResponse('Yetkisiz işlem'));
        }
        const { id } = req.params;
        if (!req.file) return res.status(400).json(errorResponse('Dosya yüklenmedi'));

        const pdfUrl = `/uploads/${req.file.filename}`;

        const invoice = await prisma.invoice.update({
            where: { id: parseInt(id) },
            data: { pdfUrl }
        });

        res.json(success(invoice, 'Fatura PDF yüklendi'));
    } catch (error) {
        next(error);
    }
};

exports.fixDataInconsistencies = async (req, res, next) => {
    try {
        // 1. Get ALL PAID invoices (Simpler query to avoid database syntax errors)
        const paidInvoices = await prisma.invoice.findMany({
            where: {
                isPaid: true
            }
        });

        let updatedCount = 0;

        // 2. Iterate and fix only those with invalid paidAmount
        for (const inv of paidInvoices) {
            // Check if paidAmount is 0, null, or significantly less than amount
            const currentPaid = Number(inv.paidAmount || 0);
            const totalAmount = Number(inv.amount || 0);

            // If it's marked PAID but paidAmount is 0 (or very small), fix it.
            if (currentPaid < totalAmount) {
                await prisma.invoice.update({
                    where: { id: inv.id },
                    data: {
                        paidAmount: totalAmount, // Force sync
                        status: 'PAID'
                    }
                });
                updatedCount++;
            }
        }

        res.json(success({
            totalChecked: paidInvoices.length,
            fixedCount: updatedCount,
            message: `${updatedCount} adet hatalı fatura verisi düzeltildi.`
        }));

    } catch (error) {
        // Return JSON error even if crash, for visibility
        res.status(500).json({ success: false, message: error.message });
    }
};
