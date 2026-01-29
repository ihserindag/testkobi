const prisma = require('../lib/prisma');
const { success, error: errorResponse } = require('../utils/response');
const aiService = require('../services/aiService');

/**
 * Müşteri Portalı Dashboard Verilerini toplar.
 * 
 * @description Müşterinin sadece kendi projelerini, faturalarını ve 
 * son güncellemelerini görmesini sağlar. Çoklu prisma sorgularını 
 * paralel çalıştırarak gecikmeyi minimuma indirir.
 */
exports.getCustomerDashboard = async (req, res) => {
    try {
        let customerId = req.user.customerId;

        // Fallback: If no customerId in token (manual user creation), try to find by email
        if (!customerId) {
            const linkedCustomer = await prisma.customer.findFirst({
                where: { email: req.user.email }
            });
            if (linkedCustomer) customerId = linkedCustomer.id;
        }

        if (!customerId) {
            return res.status(403).json(errorResponse('Müşteri hesabı ile eşleşen bir profil bulunamadı.'));
        }
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0, 0);
        const threeDaysFromNow = new Date(today);
        threeDaysFromNow.setDate(today.getDate() + 3);

        const [projects, invoices, recentUpdates, proposals] = await Promise.all([
            // Müşterinin aktif projeleri
            prisma.project.findMany({
                where: {
                    customerId: customerId,
                    status: { in: ['ACTIVE', 'IN_PROGRESS'] }
                },
                include: {
                    tasks: {
                        where: { isCompleted: false },
                        take: 5,
                        orderBy: { dueDate: 'asc' }
                    },
                    steps: {
                        orderBy: { order: 'asc' }
                    }
                },
                orderBy: { createdAt: 'desc' }
            }),

            // Müşterinin faturaları (geçmiş ve yaklaşan)
            prisma.invoice.findMany({
                where: {
                    customer: { id: customerId },
                    isPaid: false,
                    dueDate: { lte: threeDaysFromNow }
                },
                orderBy: { dueDate: 'asc' },
                take: 5
            }),

            // Son 7 günlük güncellemeler
            prisma.project.findMany({
                where: {
                    customerId: customerId
                },
                orderBy: { updatedAt: 'desc' },
                take: 5,
                select: {
                    id: true,
                    name: true,
                    status: true,
                    updatedAt: true,
                    progress: true
                }
            }),

            // Bekleyen Teklifler (DNA: Onay bekleyenler)
            prisma.proposal.findMany({
                where: {
                    customerId: customerId,
                    status: { in: ['DRAFT', 'SENT'] }
                },
                orderBy: { updatedAt: 'desc' },
                take: 3
            })
        ]);

        const allInvoicesStats = await prisma.invoice.aggregate({
            where: {
                customer: { id: customerId }
            },
            _sum: {
                amount: true,
                paidAmount: true
            }
        });

        const totalInvoiced = allInvoicesStats._sum.amount || 0;
        const totalPaidAmount = allInvoicesStats._sum.paidAmount || 0;
        const totalUnpaidBalanceValue = totalInvoiced - totalPaidAmount;

        const totalBenefits = await prisma.project.aggregate({
            where: {
                customerId: customerId,
                status: { not: 'CANCELLED' }
            },
            _sum: { estimatedBenefit: true }
        });

        res.json(success({
            customer: {
                name: req.user.name,
                companyName: req.user.companyName || 'Müşteri'
            },
            summary: {
                activeProjects: projects.length,
                activeProjects: projects.length,
                unpaidBalance: totalUnpaidBalanceValue,
                totalPaid: totalPaidAmount,
                totalBenefits: totalBenefits._sum.estimatedBenefit || 0,
                upcomingInvoices: invoices.length,
                pendingProposals: proposals.length,
                recentUpdates: recentUpdates.length
            },
            projects: projects,
            invoices: invoices,
            proposals: proposals,
            recentUpdates: recentUpdates
        }));

    } catch (error) {
        next(error);
    }
};

/**
 * Yönetici (Admin) için Günlük Brifing verilerini hazırlar.
 * 
 * @description Tüm sistem genelindeki gecikmiş ödemeleri, bugünün 
 * görevlerini ve satış potansiyelini özetler. 
 * @logic `overdueInvoices` sorgusu vadesi bugünden küçük olan 
 * ödenmemiş faturaları filtreler.
 */
exports.getDailyBriefing = async (req, res, next) => {
    try {
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0, 0);
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);

        const isAdmin = req.user.role === 'admin';
        const isCustomer = req.user.role === 'customer';
        const customerId = req.user.customerId;

        // Base filters
        const customerFilter = isCustomer && customerId ? { customerId: customerId } : {};

        // Parallel queries
        const [overdueInvoices, pendingTasks, proposalCustomers, thisMonthInvoices] = await Promise.all([
            // 1. Gecikmiş Alacaklar
            prisma.invoice.findMany({
                where: {
                    ...customerFilter,
                    isPaid: false,
                    dueDate: {
                        lt: startOfDay
                    }
                },
                include: {
                    customer: {
                        select: { companyName: true, contactName: true }
                    }
                },
                select: {
                    id: true, // Select ID explicitly
                    amount: true,
                    paidAmount: true,
                    dueDate: true,
                    customer: {
                        select: { companyName: true, contactName: true }
                    }
                },
                orderBy: {
                    dueDate: 'asc'
                },
                take: 5 // Limit to 5 for briefing to avoid huge payload
            }),

            // 2. Bugünün Bekleyen Görevleri
            prisma.task.findMany({
                where: {
                    isCompleted: false,
                    dueDate: {
                        lte: endOfDay
                    },
                    // If Admin: All tasks. If Customer: Tasks for their project or assigned to them?
                    // Usually customers see tasks in their projects.
                    ...(isAdmin ? {} : (isCustomer ? { project: { customerId } } : { assigneeId: req.user.id }))
                },
                include: {
                    project: {
                        select: { name: true, customerId: true }
                    }
                },
                orderBy: {
                    dueDate: 'asc'
                },
                take: 5
            }),

            // 3. Teklif Aşamasındaki Müşteriler (Admins Only)
            !isCustomer ? prisma.customer.count({
                where: {
                    leadStatus: 'PROPOSAL',
                    isDeleted: false
                }
            }) : 0,

            // 4. Aylık Hedef Durumu (Admins receive total, Customers receive 0/HIDDEN)
            !isCustomer ? prisma.invoice.aggregate({
                where: {
                    createdAt: {
                        gte: new Date(today.getFullYear(), today.getMonth(), 1)
                    }
                },
                _sum: {
                    paidAmount: true
                }
            }) : { _sum: { paidAmount: 0 } }
        ]);

        // Calculate Totals safely
        const overdueTotal = overdueInvoices.reduce((sum, inv) => sum + (Number(inv.amount || 0) - Number(inv.paidAmount || 0)), 0);

        let monthlyRevenue = 0;
        if (thisMonthInvoices && thisMonthInvoices._sum) {
            monthlyRevenue = Number(thisMonthInvoices._sum.paidAmount || 0);
        }

        res.json(success({
            user: req.user?.name || 'Kullanıcı',
            date: new Date(),
            summary: {
                overdueCount: overdueInvoices.length,
                overdueTotal: overdueTotal,
                pendingTasksCount: pendingTasks.length,
                proposalCount: proposalCustomers, // Already 0 if customer
                monthlyRevenue: monthlyRevenue
            },
            details: {
                overdueInvoices: overdueInvoices,
                pendingTasks: pendingTasks
            },
            isCustomer // Send flag to frontend
        }));

    } catch (error) {
        console.error('Daily Briefing Error:', error); // Log to Render console
        next(error);
    }
};

exports.getCalendarEvents = async (req, res, next) => {
    try {
        const [projects, invoices, tasks] = await Promise.all([
            prisma.project.findMany({
                where: { status: { not: 'CANCELLED' } },
                select: {
                    id: true,
                    name: true,
                    startDate: true,
                    endDate: true,
                    createdAt: true,
                    status: true
                }
            }),
            prisma.invoice.findMany({
                where: { isPaid: false },
                select: { id: true, amount: true, dueDate: true, description: true }
            }),
            prisma.task.findMany({
                where: { isCompleted: false },
                include: { project: { select: { name: true } } }
            })
        ]);

        const events = [
            ...projects.map(p => ({
                id: `p-${p.id}`,
                title: `PROJE: ${p.name}`,
                start: p.startDate || p.createdAt,  // Use startDate if available, fallback to createdAt
                end: p.endDate,  // Add end date for better calendar visualization
                type: 'PROJECT',
                color: '#3b82f6'
            })),
            ...invoices.map(i => ({
                id: `i-${i.id}`,
                title: `Fatura: ${i.amount} ₺`,
                start: i.dueDate,
                type: 'INVOICE',
                color: '#ef4444'
            })),
            ...tasks.map(t => ({
                id: `t-${t.id}`,
                title: `GÖREV: ${t.title}`,
                start: t.dueDate,
                type: 'TASK',
                color: '#10b981',
                projectName: t.project?.name
            }))
        ];

        res.json(success(events));
    } catch (error) {
        next(error);
    }
};

/**
 * Haftalık AI Risk Raporu Datasını Hazırlar.
 * 
 * @description Önümüzdeki 7 gün içindeki tüm kritik fatura ve görevleri 
 * toplar ve analiz edilmesi için `aiService.generateRiskReport` fonksiyonuna iletir.
 * Bu, sistemin proaktif (önleyici) zekasını besleyen ana damardır.
 */
exports.getWeeklyRiskReport = async (req, res, next) => {
    try {
        const today = new Date();
        const nextWeek = new Date();
        nextWeek.setDate(today.getDate() + 7);

        const [upcomingInvoices, upcomingTasks] = await Promise.all([
            prisma.invoice.findMany({
                where: {
                    isPaid: false,
                    dueDate: { lte: nextWeek }
                },
                include: { customer: { select: { companyName: true } } }
            }),
            prisma.task.findMany({
                where: {
                    isCompleted: false,
                    dueDate: { lte: nextWeek }
                }
            })
        ]);

        const riskContext = {
            upcomingInvoices,
            upcomingTasks,
            reportDate: today.toLocaleDateString('tr-TR')
        };

        const report = await aiService.generateRiskReport(riskContext);
        res.json(success(report));
    } catch (error) {
        next(error);
    }
};
