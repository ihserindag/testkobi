const prisma = require('../lib/prisma');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

// Create a new support ticket
exports.createTicket = async (req, res, next) => {
    try {
        const { subject, priority, projectId, initialMessage } = req.body;
        const customerId = req.user.role === 'customer' ? req.user.customerId : req.body.customerId;

        if (!customerId) {
            return res.status(400).json(error('Müşteri ID bulunamadı.'));
        }

        const ticket = await prisma.ticket.create({
            data: {
                subject,
                priority: priority || 'MEDIUM',
                customerId: parseInt(customerId),
                projectId: projectId ? parseInt(projectId) : null,
                messages: {
                    create: {
                        content: initialMessage,
                        senderId: req.user.id
                    }
                }
            },
            include: {
                messages: true
            }
        });

        logger.info('Yeni destek talebi oluşturuldu: %d', ticket.id);
        res.status(201).json(success(ticket, 'Destek talebi başarıyla oluşturuldu.'));
    } catch (err) {
        logger.error('Ticket oluşturma hatası: %s', err.message);
        next(err);
    }
};

// Get all tickets (filtered by user role)
exports.getTickets = async (req, res, next) => {
    try {
        const where = {};
        if (req.user.role === 'customer') {
            where.customerId = req.user.customerId;
        }

        const tickets = await prisma.ticket.findMany({
            where,
            include: {
                customer: { select: { companyName: true } },
                project: { select: { name: true } },
                _count: { select: { messages: true } },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    include: { sender: { select: { name: true } } }
                }
            },
            orderBy: { updatedAt: 'desc' }
        });

        res.json(success(tickets));
    } catch (err) {
        next(err);
    }
};

// Get ticket details with messages
exports.getTicketDetails = async (req, res, next) => {
    try {
        const { id } = req.params;
        const ticket = await prisma.ticket.findUnique({
            where: { id: parseInt(id) },
            include: {
                customer: { select: { companyName: true } },
                project: { select: { name: true } },
                messages: {
                    include: {
                        sender: { select: { name: true, role: true, avatar: true } }
                    },
                    orderBy: { createdAt: 'asc' }
                }
            }
        });

        if (!ticket) return res.status(404).json(error('Talep bulunamadı.'));

        // Authorization check
        if (req.user.role === 'customer' && ticket.customerId !== req.user.customerId) {
            return res.status(403).json(error('Bu talebe erişim yetkiniz yok.'));
        }

        res.json(success(ticket));
    } catch (err) {
        next(err);
    }
};

// Send a message in a ticket
exports.sendMessage = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { content } = req.body;

        const ticket = await prisma.ticket.findUnique({
            where: { id: parseInt(id) },
            include: { customer: { select: { companyName: true } } }
        });

        if (!ticket) return res.status(404).json(error('Talep bulunamadı.'));

        const message = await prisma.message.create({
            data: {
                content,
                ticketId: parseInt(id),
                senderId: req.user.id
            },
            include: {
                sender: { select: { name: true, role: true } }
            }
        });

        // Update ticket updatedAt timestamp
        await prisma.ticket.update({
            where: { id: parseInt(id) },
            data: { updatedAt: new Date() }
        });

        // Send notifications based on who sent the message
        if (req.user.role === 'admin' || req.user.role === 'staff') {
            // Admin/Staff sent message -> Notify customer
            const customerUser = await prisma.user.findFirst({
                where: { customerId: ticket.customerId }
            });

            if (customerUser) {
                await prisma.notification.create({
                    data: {
                        userId: customerUser.id,
                        title: 'Destek Yanıtı Geldi',
                        message: `#${ticket.id} numaralı "${ticket.subject}" talebinize yeni bir yanıt geldi.`,
                        type: 'TICKET'
                    }
                });
            }
        } else if (req.user.role === 'customer') {
            // Customer sent message -> Notify all admin/staff users
            const adminUsers = await prisma.user.findMany({
                where: { role: { in: ['admin', 'staff'] } }
            });

            for (const adminUser of adminUsers) {
                await prisma.notification.create({
                    data: {
                        userId: adminUser.id,
                        title: 'Yeni Destek Mesajı',
                        message: `${ticket.customer?.companyName || 'Müşteri'} #${ticket.id} numaralı talebe mesaj gönderdi.`,
                        type: 'TICKET'
                    }
                });
            }
        }

        logger.info('Talebe mesaj eklendi: %d', ticket.id);
        res.status(201).json(success(message, 'Mesaj gönderildi.'));
    } catch (err) {
        next(err);
    }
};

// Update ticket status (Admin only)
exports.updateTicketStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (req.user.role === 'customer') {
            return res.status(403).json(error('Bu işlem için yetkiniz yok.'));
        }

        const ticket = await prisma.ticket.update({
            where: { id: parseInt(id) },
            data: { status },
            include: { customer: { select: { companyName: true } } }
        });

        // Get ticket owner (first message sender is usually the customer, but ticket has customerId)
        const ticketUser = await prisma.user.findFirst({
            where: { customerId: ticket.customerId }
        });

        if (ticketUser) {
            await prisma.notification.create({
                data: {
                    userId: ticketUser.id,
                    title: 'Destek Talebi Güncellendi',
                    message: `#${ticket.id} numaralı "${ticket.subject}" talebinizin durumu "${status}" olarak güncellendi.`,
                    type: 'TICKET'
                }
            });
        }

        logger.info('Talep durumu güncellendi: %d -> %s', ticket.id, status);
        res.json(success(ticket, 'Talep durumu güncellendi.'));
    } catch (err) {
        next(err);
    }
};

// Update ticket priority (Admin only)
exports.updateTicketPriority = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { priority } = req.body;

        if (req.user.role === 'customer') {
            return res.status(403).json(error('Bu işlem için yetkiniz yok.'));
        }

        const ticket = await prisma.ticket.update({
            where: { id: parseInt(id) },
            data: { priority }
        });

        logger.info('Talep önceliği güncellendi: %d -> %s', ticket.id, priority);
        res.json(success(ticket, 'Talep önceliği güncellendi.'));
    } catch (err) {
        next(err);
    }
};
