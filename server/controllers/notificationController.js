const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { success, error: errorResponse } = require('../utils/response');

exports.getNotifications = async (req, res) => {
    try {
        const notifications = await prisma.notification.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' },
            take: 20
        });
        res.json(success(notifications));
    } catch (error) {
        next(error);
    }
};

exports.markAsRead = async (req, res) => {
    try {
        await prisma.notification.updateMany({
            where: { userId: req.user.id, isRead: false },
            data: { isRead: true }
        });
        res.json({ message: 'Okundu olarak işaretlendi' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'İşlem başarısız' });
    }
};

// Helper function to create notification internally
exports.createNotification = async (userId, title, message, type = 'INFO') => {
    try {
        await prisma.notification.create({
            data: {
                userId,
                title,
                message,
                type
            }
        });
    } catch (error) {
        console.error('Notification creation failed:', error);
    }
};
