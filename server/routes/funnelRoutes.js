const express = require('express');
const router = express.Router();
const funnelController = require('../controllers/funnelController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, funnelController.getKanbanData);
router.put('/:id/stage', authMiddleware, funnelController.updateStage);

module.exports = router;
