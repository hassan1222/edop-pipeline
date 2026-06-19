const express = require('express');
const orderController = require('../controllers/order');
const productController = require('../controllers/product');
const validate = require('../middleware/validate');
const { validateCreateOrder, validateUpdatePreferences } = require('../validators/order');

const router = express.Router();

router.get('/products', productController.getProducts);
router.post('/orders', validate(validateCreateOrder), orderController.createOrder);
router.get('/orders/:id', orderController.getOrderById);

// Admin logs, user preferences
router.get('/logs', orderController.getSystemLogs);
router.get('/preferences', orderController.getPreferences);
router.put('/preferences', validate(validateUpdatePreferences), orderController.updatePreferences);
router.get('/notifications', orderController.getNotifications);

module.exports = router;
