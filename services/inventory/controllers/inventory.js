const inventoryService = require('../services/inventory');

async function getInventory(req, res, next) {
  try {
    const inventory = await inventoryService.getInventoryDetails();
    res.json(inventory);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getInventory,
};
