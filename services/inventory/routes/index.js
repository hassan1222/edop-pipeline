const express = require('express');
const inventoryController = require('../controllers/inventory');

const router = express.Router();

router.get('/inventory', inventoryController.getInventory);

module.exports = router;
