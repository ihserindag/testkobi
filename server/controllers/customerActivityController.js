const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

// Create a new customer activity
exports.createActivity = async (req, res, next) => {
    try {
        const { customerId } = req.params;
        const { type, content } = req.body;

        if (!type || !content) {
            return res.status(400).json(error('Tip ve içerik alanları zorunludur.'));
        }

        const activity = await prisma.customerActivity.create({
            data: {
                type,
                content,
                customerId: parseInt(customerId),
                userId: req.user.id
            },
            include: {
                user: { select: { name: true, role: true } }
            }
        });

        logger.info('Müşteri aktivitesi kaydedildi: %d', activity.id);
        res.status(201).json(success(activity, 'Aktivite başarıyla kaydedildi.'));
    } catch (err) {
        logger.error('Müşteri aktivitesi kaydetme hatası: %s', err.message);
        next(err);
    }
};

// Get activities for a customer
exports.getActivities = async (req, res, next) => {
    try {
        const { customerId } = req.params;

        const activities = await prisma.customerActivity.findMany({
            where: { customerId: parseInt(customerId) },
            include: {
                user: { select: { name: true, role: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(success(activities));
    } catch (err) {
        next(err);
    }
};

// Delete an activity (Admin/Staff only)
exports.deleteActivity = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (req.user.role === 'customer') {
            return res.status(403).json(error('Bu işlem için yetkiniz yok.'));
        }

        await prisma.customerActivity.delete({
            where: { id: parseInt(id) }
        });

        res.json(success(null, 'Aktivite silindi.'));
    } catch (err) {
        next(err);
    }
};
