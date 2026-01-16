const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware); // Tüm AI rotaları korumalıdır

router.post('/analyze-funnel', aiController.analyzeFunnel);
router.post('/suggest-reengagement', aiController.suggestReengagement);
router.get('/config-status', aiController.checkConfig);

module.exports = router;
