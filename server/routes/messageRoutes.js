const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { z } = require('zod');

// Validation schemas
const createTicketSchema = z.object({
    subject: z.string().min(3, 'Konu en az 3 karakter olmalıdır.'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    projectId: z.number().optional().nullable(),
    initialMessage: z.string().min(5, 'Mesaj en az 5 karakter olmalıdır.'),
    customerId: z.number().optional() // Optional if customer is creating it
});

const sendMessageSchema = z.object({
    content: z.string().min(1, 'Mesaj boş olamaz.')
});

// Routes
router.post('/', authMiddleware, validate(createTicketSchema), messageController.createTicket);
router.get('/', authMiddleware, messageController.getTickets);
router.get('/:id', authMiddleware, messageController.getTicketDetails);
router.post('/:id/messages', authMiddleware, validate(sendMessageSchema), messageController.sendMessage);
router.patch('/:id/status', authMiddleware, messageController.updateTicketStatus);
router.patch('/:id/priority', authMiddleware, messageController.updateTicketPriority);

module.exports = router;
