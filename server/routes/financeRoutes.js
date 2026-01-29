const express = require('express');
const router = express.Router();
const financeController = require('../controllers/financeController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.get('/invoices', authMiddleware, financeController.getInvoices);
router.post('/invoices', authMiddleware, financeController.createInvoice);
router.delete('/invoices/:id', authMiddleware, financeController.deleteInvoice);
router.patch('/invoices/:id', authMiddleware, financeController.updateInvoiceStatus);
router.post('/invoices/:id/payments', authMiddleware, financeController.addPayment);
router.post('/invoices/:id/pdf', authMiddleware, upload.single('pdf'), financeController.uploadInvoicePDF);
router.get('/stats', authMiddleware, financeController.getStats);
router.get('/fix-data', financeController.fixDataInconsistencies); // Temporary migration route

module.exports = router;
