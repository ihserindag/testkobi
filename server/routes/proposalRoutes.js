const express = require('express');
const router = express.Router();
const proposalController = require('../controllers/proposalController');
const protect = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', proposalController.getProposals);
router.post('/', proposalController.createProposal);
router.get('/:id', proposalController.getProposalDetails);
router.post('/:id/approve', proposalController.approveProposal);
router.post('/:id/reject', proposalController.rejectProposal);

module.exports = router;
