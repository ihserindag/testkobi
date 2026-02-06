const prisma = require('../lib/prisma');

const { createNotification } = require('./notificationController');
const { success, error: errorResponse } = require('../utils/response');

// --- TEMPLATES ---
exports.getTemplates = async (req, res) => {
    try {
        const templates = await prisma.contractTemplate.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(success(templates));
    } catch (error) {
        next(error);
    }
};

exports.createTemplate = async (req, res) => {
    try {
        const { name, content } = req.body;
        const template = await prisma.contractTemplate.create({
            data: { name, content }
        });
        res.status(201).json(success(template, 'Şablon oluşturuldu'));
    } catch (error) {
        next(error);
    }
};

exports.deleteTemplate = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.contractTemplate.delete({ where: { id: parseInt(id) } });
        res.json({ message: 'Şablon silindi' });
    } catch (error) {
        res.status(500).json({ error: 'Kullanımda olabilir, silinemedi' });
    }
};

// --- CONTRACTS ---
exports.getContracts = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const where = {};
        if (req.user.role === 'customer' && req.user.customerId) {
            where.customerId = req.user.customerId;
        }

        const [contracts, total] = await Promise.all([
            prisma.contract.findMany({
                where,
                include: {
                    customer: { select: { companyName: true, contactName: true } },
                    project: { select: { name: true } }
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit
            }),
            prisma.contract.count({ where })
        ]);

        res.json(success({
            contracts,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        }));
    } catch (error) {
        next(error);
    }
};

exports.createContract = async (req, res) => {
    try {
        const { customerId, projectId, templateId, name, content } = req.body;

        let contractContent = content;

        // If templateId provided, load content from template (if content not explicitly sent)
        if (templateId && !content) {
            const template = await prisma.contractTemplate.findUnique({ where: { id: parseInt(templateId) } });
            if (template) {
                contractContent = template.content;
                // TODO: Here we could replace placeholders like {{Company}} with customer data
            }
        }

        const contract = await prisma.contract.create({
            data: {
                name,
                content: contractContent || '',
                customerId: parseInt(customerId),
                projectId: projectId ? parseInt(projectId) : null,
                status: 'DRAFT'
            }
        });

        // Create notification for all ADMIN/STAFF users
        const users = await prisma.user.findMany({
            where: { role: { in: ['ADMIN', 'STAFF'] } }
        });
        for (const user of users) {
            await createNotification(user.id, 'Yeni Sözleşme', `"${name}" sözleşmesi oluşturuldu.`, 'INFO');
        }

        res.status(201).json(contract);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Sözleşme oluşturulamadı' });
    }
};

exports.getContractDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const contract = await prisma.contract.findUnique({
            where: { id: parseInt(id) },
            include: {
                customer: true,
                project: true,
                invoices: true
            }
        });
        if (!contract) return res.status(404).json(errorResponse('Sözleşme bulunamadı'));
        res.json(success(contract));
    } catch (error) {
        next(error);
    }
};

exports.updateContractStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // DRAFT, SENT, SIGNED, REJECTED
        const data = { status };

        const oldContract = await prisma.contract.findUnique({
            where: { id: parseInt(id) }
        });

        if (status === 'SIGNED') {
            data.signedAt = new Date();
        }

        const contract = await prisma.contract.update({
            where: { id: parseInt(id) },
            data
        });

        // Create notification for all ADMIN/STAFF users
        const users = await prisma.user.findMany({
            where: { role: { in: ['ADMIN', 'STAFF'] } }
        });

        const statusMessages = {
            'SENT': 'Gönderildi',
            'SIGNED': 'İmzalandı',
            'REJECTED': 'Reddedildi',
            'DRAFT': 'Taslak'
        };

        const statusLabels = {
            'SENT': 'Gönderildi',
            'SIGNED': 'İmzalandı',
            'REJECTED': 'Reddedildi',
            'DRAFT': 'Taslak'
        };

        if (oldContract && oldContract.status !== status) {
            for (const user of users) {
                await createNotification(
                    user.id,
                    'Sözleşme Durum Güncellemesi',
                    `"${contract.name}" sözleşmesi durumu: ${statusLabels[oldContract.status]} → ${statusLabels[status]}`,
                    'INFO'
                );
            }
        }

        res.json(contract);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Güncelleme başarısız' });
    }
};
