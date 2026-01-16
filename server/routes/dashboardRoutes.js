const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authenticateToken = require('../middleware/authMiddleware');

router.get('/briefing', authenticateToken, dashboardController.getDailyBriefing);
router.get('/customer', authenticateToken, dashboardController.getCustomerDashboard);
router.get('/calendar-events', authenticateToken, dashboardController.getCalendarEvents);
router.get('/risk-report', authenticateToken, dashboardController.getWeeklyRiskReport);

module.exports = router;
