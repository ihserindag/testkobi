const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { createProjectSchema, updateProjectSchema } = require('../validations/projectSchema');

const multer = require('multer');
const path = require('path');

// Configure Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Document Routes
router.post('/:projectId/documents', authMiddleware, upload.single('file'), projectController.uploadDocument);
router.delete('/documents/:docId', authMiddleware, projectController.deleteDocument);

// Task Routes
router.post('/:projectId/tasks', authMiddleware, projectController.createTask);
router.patch('/tasks/:taskId', authMiddleware, projectController.updateTaskStatus);
router.delete('/tasks/:taskId', authMiddleware, projectController.deleteTask);

router.get('/', authMiddleware, projectController.getProjects);
router.post('/', authMiddleware, validate(createProjectSchema), projectController.createProject);
router.delete('/:id', authMiddleware, projectController.deleteProject);
router.patch('/:id', authMiddleware, validate(updateProjectSchema), projectController.updateProject);
router.get('/:id', authMiddleware, projectController.getProjectDetails);
router.post('/:projectId/steps', authMiddleware, projectController.createStep);
router.patch('/steps/:stepId', authMiddleware, projectController.updateStep);
router.delete('/steps/:stepId', authMiddleware, projectController.deleteStep);
router.post('/:id/comments', authMiddleware, projectController.addComment);
router.post('/:id/create-quote', authMiddleware, projectController.createProjectQuote);
router.post('/:id/activate', authMiddleware, projectController.activateProject);
router.post('/:id/payment', authMiddleware, projectController.addProjectPayment);

// Milestone Routes
router.post('/:projectId/milestones', authMiddleware, projectController.createMilestone);
router.patch('/milestones/:milestoneId', authMiddleware, projectController.updateMilestone);
router.delete('/milestones/:milestoneId', authMiddleware, projectController.deleteMilestone);

module.exports = router;
