const express = require('express');
const router = express.Router();
const templateController = require('../controllers/templateController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, templateController.getTemplates);
router.get('/:id', authMiddleware, templateController.getTemplateDetails);
router.post('/', authMiddleware, templateController.createTemplate);
router.delete('/:id', authMiddleware, templateController.deleteTemplate);

module.exports = router;
