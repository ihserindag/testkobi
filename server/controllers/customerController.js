const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');
const logger = require('../utils/logger');
const { success, error: errorResponse } = require('../utils/response');

// Helper to sync Customer with User account
const syncCustomerUser = async (customer, password) => {
    if (!customer.email || !password) return;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email: customer.email } });

        if (existingUser) {
            // Update existing user if it's a customer or upgrade to linked account
            // Be careful not to hijack admin accounts. Only update if existingUser.role is CUSTOMER or undefined?
            // For safety, let's only update if no role conflict, or just update password/link.
            await prisma.user.update({
                where: { email: customer.email },
                data: {
                    password: hashedPassword,
                    customerId: customer.id,
                    role: existingUser.role?.toLowerCase() === 'admin' ? 'ADMIN' : 'CUSTOMER' // Keep original casing for DB if needed, but check case-insensitively
                }
            });
        } else {
            // Create new user
            await prisma.user.create({
                data: {
                    email: customer.email,
                    password: hashedPassword,
                    name: customer.contactName || customer.companyName,
                    role: 'CUSTOMER',
                    customerId: customer.id
                }
            });
        }
    } catch (error) {
        logger.error('Error syncing customer user:', { error: error.message, customerEmail: customer.email });
    }
};

exports.getCustomers = async (req, res, next) => {
    try {
        const isAll = req.query.all === 'true';
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const where = { isDeleted: false };
        if (req.query.deleted === 'true') {
            where.isDeleted = true;
        }

        if (req.user && req.user.role === 'customer' && req.user.customerId) {
            where.id = req.user.customerId;
        }

        // Lightweight fetch for dropdowns
        if (isAll) {
            const customers = await prisma.customer.findMany({
                where,
                select: { id: true, companyName: true, contactName: true },
                orderBy: { companyName: 'asc' }
            });
            return res.json(success({ customers }));
        }

        const [customers, total] = await Promise.all([
            prisma.customer.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                include: {
                    _count: {
                        select: { projects: true }
                    }
                },
                skip,
                take: limit
            }),
            prisma.customer.count({ where })
        ]);

        logger.info('Müşteriler listelendi. Sayfa: %d, Toplam: %d', page, total);

        res.json(success({
            customers,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        }));
    } catch (error) {
        logger.error('Müşteri listeleme hatası: %s', error.message);
        next(error);
    }
};

exports.createCustomer = async (req, res, next) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json({ error: 'Yetkisiz işlem' });
        }
        const {
            companyName, contactName, email, phone, address, leadStatus,
            taxId, taxOffice, authorizedPersonId, authorizedPersonPassword,
            naceCode, foundationDate, employeeCount, annualRevenue, chamber,
            pastSupports, notes
        } = req.body;

        // Data is already sanitized and transformed by Zod middleware
        // Remove UI-only fields that don't exist in database schema
        const { hasPanelAccess, ...rawData } = req.body;

        // Additional sanitization: Convert empty strings to null for optional fields
        const customerData = {
            ...rawData,
            foundationDate: rawData.foundationDate ? new Date(rawData.foundationDate) : null,
            employeeCount: rawData.employeeCount ? parseInt(rawData.employeeCount) : null,
            annualRevenue: rawData.annualRevenue ? parseFloat(rawData.annualRevenue) : null,
            email: rawData.email || null,
            phone: rawData.phone || null,
            address: rawData.address || null,
            contactName: rawData.contactName || null,
            taxId: rawData.taxId || null,
            taxOffice: rawData.taxOffice || null,
            naceCode: rawData.naceCode || null,
            authorizedPersonId: rawData.authorizedPersonId || null,
            authorizedPersonPassword: rawData.authorizedPersonPassword || null,
            chamber: rawData.chamber || null,
            pastSupports: rawData.pastSupports || null,
            notes: rawData.notes || null
        };

        const newCustomer = await prisma.customer.create({
            data: customerData
        });

        // Sync User Account if password provided
        if (authorizedPersonPassword && email) {
            await syncCustomerUser(newCustomer, authorizedPersonPassword);
        }

        res.status(201).json(success(newCustomer, 'Müşteri başarıyla oluşturuldu'));
    } catch (error) {
        next(error);
    }
};

exports.updateCustomer = async (req, res, next) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json({ error: 'Yetkisiz işlem' });
        }
        const { id } = req.params;
        const {
            companyName, contactName, email, phone, address, leadStatus,
            taxId, taxOffice, authorizedPersonId, authorizedPersonPassword,
            naceCode, foundationDate, employeeCount, annualRevenue, chamber,
            pastSupports, notes
        } = req.body;

        // Strict Sanitization & Type Conversion
        const data = {};
        if (companyName !== undefined) data.companyName = companyName;
        if (contactName !== undefined) data.contactName = contactName || null;
        if (email !== undefined) data.email = email || null;
        if (phone !== undefined) data.phone = phone || null;
        if (address !== undefined) data.address = address || null;
        if (leadStatus !== undefined) data.leadStatus = leadStatus;
        if (taxId !== undefined) data.taxId = taxId || null;
        if (taxOffice !== undefined) data.taxOffice = taxOffice || null;
        if (authorizedPersonId !== undefined) data.authorizedPersonId = authorizedPersonId || null;
        if (authorizedPersonPassword !== undefined) data.authorizedPersonPassword = authorizedPersonPassword || null;
        if (naceCode !== undefined) data.naceCode = naceCode || null;
        if (foundationDate !== undefined) data.foundationDate = foundationDate ? new Date(foundationDate) : null;
        if (employeeCount !== undefined) data.employeeCount = employeeCount ? parseInt(employeeCount) : null;
        if (annualRevenue !== undefined) data.annualRevenue = annualRevenue ? parseFloat(annualRevenue) : null;
        if (chamber !== undefined) data.chamber = chamber || null;
        if (pastSupports !== undefined) data.pastSupports = pastSupports || null;
        if (notes !== undefined) data.notes = notes || null;

        const updatedCustomer = await prisma.customer.update({
            where: { id: parseInt(id) },
            data: data
        });

        // Sync User if needed
        if (data.authorizedPersonPassword && updatedCustomer.email) {
            await syncCustomerUser(updatedCustomer, data.authorizedPersonPassword);
        }

        res.json(success(updatedCustomer, 'Müşteri başarıyla güncellendi'));
    } catch (error) {
        next(error);
    }
};

exports.getCustomerDetails = async (req, res, next) => {
    try {
        const { id } = req.params;
        const customer = await prisma.customer.findUnique({
            where: { id: parseInt(id) },
            include: {
                projects: {
                    include: {
                        _count: { select: { tasks: true, steps: true } }
                    },
                    orderBy: {
                        updatedAt: 'desc'
                    }
                },
                invoices: {
                    orderBy: {
                        dueDate: 'desc'
                    }
                },
                contracts: {
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            }
        });

        if (!customer) {
            return res.status(404).json({ error: 'Müşteri bulunamadı' });
        }

        if (req.user.role === 'customer' && customer.id !== req.user.customerId) {
            return res.status(403).json(errorResponse('Bu müşteri detaylarını görüntüleme yetkiniz yok', 403));
        }

        // --- BACKEND FINANCIAL CALCULATION (CENTRALIZED LOGIC) ---
        let totalInvoiced = 0;
        let totalPaid = 0;
        let totalProjectValue = 0; // Total contract amounts

        // 1. Project Financials Breakdown
        const projectFinancials = customer.projects.map(project => {
            const contractAmount = project.contractAmount || 0;
            totalProjectValue += contractAmount;

            // Find invoices related to this project
            const projectInvoices = customer.invoices.filter(inv => inv.projectId === project.id);

            let projectPaid = 0;
            let projectInvoiced = 0;

            projectInvoices.forEach(inv => {
                const amount = Number(inv.amount || 0);
                projectInvoiced += amount;
                if (inv.isPaid) {
                    projectPaid += amount;
                } else {
                    projectPaid += Number(inv.paidAmount || 0);
                }
            });

            // Status Logic
            let paymentStatus = 'PENDING';
            if (projectPaid >= contractAmount && contractAmount > 0) {
                paymentStatus = 'PAID';
            } else if (projectPaid > 0) {
                paymentStatus = 'PARTIAL';
            }

            return {
                id: project.id,
                name: project.name,
                contractAmount: contractAmount,
                invoiced: projectInvoiced,
                paid: projectPaid,
                remaining: Math.max(0, contractAmount - projectPaid),
                status: paymentStatus
            };
        });

        // 2. Global Invoice Stats (Existing Logic + Verification)
        if (customer.invoices && customer.invoices.length > 0) {
            for (const inv of customer.invoices) {
                const amount = Number(inv.amount || 0);
                totalInvoiced += amount;

                if (inv.isPaid) {
                    totalPaid += amount;
                } else {
                    totalPaid += Number(inv.paidAmount || 0);
                }
            }
        }
        const totalPending = totalInvoiced - totalPaid;

        // Attach computed stats to the response
        const customerWithStats = {
            ...customer,
            financialStats: {
                totalInvoiced,
                totalPaid,
                totalPending,
                totalProjectValue
            },
            projectFinancials
        };

        res.json(success(customerWithStats));
    } catch (error) {
        next(error);
    }
};

exports.deleteCustomer = async (req, res) => {
    if (req.user.role === 'customer') {
        return res.status(403).json({ error: 'Yetkisiz işlem' });
    }
    const { id } = req.params;
    try {
        const customerId = parseInt(id);

        // Check if Hard Delete (Permanent)
        if (req.query.force === 'true') {
            await prisma.$transaction([
                // 1. Clean up Project children
                prisma.task.deleteMany({ where: { project: { customerId } } }),
                prisma.timelineItem.deleteMany({ where: { project: { customerId } } }),
                prisma.projectStep.deleteMany({ where: { project: { customerId } } }),
                prisma.projectDocument.deleteMany({ where: { project: { customerId } } }),

                // 2. Delete Projects
                prisma.project.deleteMany({ where: { customerId: customerId } }),

                // 3. Delete Invoices
                prisma.invoice.deleteMany({ where: { customerId: customerId } }),

                // 4. Delete Contracts
                prisma.contract.deleteMany({ where: { customerId: customerId } }),

                // 5. Delete Customer
                prisma.customer.delete({ where: { id: customerId } })
            ]);
            res.json({ message: 'Müşteri kalıcı olarak silindi' });
        } else {
            // Soft Delete
            await prisma.customer.update({
                where: { id: customerId },
                data: { isDeleted: true, deletedAt: new Date() }
            });
            res.json({ message: 'Müşteri çöp kutusuna taşındı' });
        }
    } catch (error) {
        logger.error('Delete User Error:', { error: error.message, id });
        console.error('Delete customer error:', error);
        res.status(500).json({ error: 'Müşteri silinemedi' });
    }
};

exports.restoreCustomer = async (req, res) => {
    if (req.user.role === 'customer') {
        return res.status(403).json({ error: 'Yetkisiz işlem' });
    }
    const { id } = req.params;
    try {
        await prisma.customer.update({
            where: { id: parseInt(id) },
            data: { isDeleted: false, deletedAt: null }
        });
    } catch (error) {
        logger.error('Restore Customer Error:', { error: error.message, id });
        console.error('Restore customer error:', error);
        res.status(500).json({ error: 'Müşteri geri yüklenemedi' });
    }
};
