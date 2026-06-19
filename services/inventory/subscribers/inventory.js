const { rabbitmq, logger } = require('shared');
const inventoryService = require('../services/inventory');

async function start() {
  try {
    // Subscribe to order.created
    await rabbitmq.subscribeEvent(
      'inventory-order-created-queue', 
      ['order.created'], 
      inventoryService.handleOrderCreated
    );

    // Subscribe to payment.failed
    await rabbitmq.subscribeEvent(
      'inventory-payment-failed-queue', 
      ['payment.failed'], 
      inventoryService.handlePaymentFailed
    );

    await logger.logSystem('Inventory Service', 'INFO', 'Listening for inventory-related event topics.');
  } catch (err) {
    await logger.logSystem('Inventory Service', 'ERROR', `Subscription setup failed: ${err.message}`);
    throw err;
  }
}

module.exports = {
  start,
};
