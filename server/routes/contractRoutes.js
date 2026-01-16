const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contractController');
const authMiddleware = require('../middleware/authMiddleware');

// Templates
router.get('/templates', authMiddleware, contractController.getTemplates);
router.post('/templates', authMiddleware, contractController.createTemplate);
router.delete('/templates/:id', authMiddleware, contractController.deleteTemplate);

// Contracts
router.get('/', authMiddleware, contractController.getContracts);
router.post('/', authMiddleware, contractController.createContract);
router.get('/:id', authMiddleware, contractController.getContractDetails);
router.patch('/:id/status', authMiddleware, contractController.updateContractStatus);

module.exports = router;
