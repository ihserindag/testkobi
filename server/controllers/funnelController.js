const prisma = require('../lib/prisma');
const { success, error: errorResponse } = require('../utils/response');

// Get all customers grouped by leadStatus
exports.getKanbanData = async (req, res) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json({ error: 'Yetkisiz erişim' });
        }

        const customers = await prisma.customer.findMany({
            where: {
                isArchived: false,
                isDeleted: false
            },
            select: {
                id: true,
                companyName: true,
                contactName: true,
                leadStatus: true,
                email: true,
                createdAt: true,
            },
            orderBy: { updatedAt: 'desc' }
        });

        const columns = {
            POTENTIAL: { id: 'POTENTIAL', title: 'Potansiyel', items: [] },
            CONTACTED: { id: 'CONTACTED', title: 'Görüşüldü', items: [] },
            PROPOSAL: { id: 'PROPOSAL', title: 'Teklif Gönderildi', items: [] },
            CLOSED: { id: 'CLOSED', title: 'Sözleşme / Satış', items: [] },
        };

        customers.forEach(customer => {
            // Default to POTENTIAL if status is unknown
            const status = columns[customer.leadStatus] ? customer.leadStatus : 'POTENTIAL';
            columns[status].items.push(customer);
        });

        res.json(success(columns));
    } catch (error) {
        next(error);
    }
};

// Update customer status
exports.updateStage = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['POTENTIAL', 'CONTACTED', 'PROPOSAL', 'CLOSED'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Geçersiz durum' });
        }

        const updatedCustomer = await prisma.customer.update({
            where: { id: parseInt(id) },
            data: { leadStatus: status },
        });

        res.json(updatedCustomer);
    } catch (error) {
        console.error('Error updating stage:', error);
        res.status(500).json({ error: 'Durum güncellenemedi' });
    }
};
