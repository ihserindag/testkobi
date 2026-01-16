const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const customerActivityController = require('../controllers/customerActivityController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { createCustomerSchema, updateCustomerSchema } = require('../validations/customerSchema');

router.get('/', authMiddleware, customerController.getCustomers);
router.post('/', authMiddleware, validate(createCustomerSchema), customerController.createCustomer);
router.get('/:id', authMiddleware, customerController.getCustomerDetails);
router.put('/:id', authMiddleware, validate(updateCustomerSchema), customerController.updateCustomer);
router.delete('/:id', authMiddleware, customerController.deleteCustomer);
router.post('/:id/restore', authMiddleware, customerController.restoreCustomer);

// Activity Routes
router.get('/:customerId/activities', authMiddleware, customerActivityController.getActivities);
router.post('/:customerId/activities', authMiddleware, customerActivityController.createActivity);
router.delete('/activities/:id', authMiddleware, customerActivityController.deleteActivity);

module.exports = router;
