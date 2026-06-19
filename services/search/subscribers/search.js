const { rabbitmq, logger } = require('shared');
const searchService = require('../services/search');

async function syncOrderToES(event, routingKey) {
  const { orderId } = event;
  if (!orderId) return;

  await logger.logSystem('Search Service', 'INFO', `Syncing order ${orderId} on event: ${routingKey}`);

  // Sleep briefly to let the PostgreSQL transaction finalize
  await new Promise(resolve => setTimeout(resolve, 500));

  try {
    await searchService.indexOrder(orderId);
  } catch (err) {
    await logger.logSystem('Search Service', 'ERROR', `Sync failure for order ${orderId}: ${err.message}`);
    throw err;
  }
}

async function start() {
  try {
    await rabbitmq.subscribeEvent('search-order-sync-queue', [
      'order.created',
      'order.validated',
      'order.fulfilled',
      'order.failed',
      'payment.failed'
    ], syncOrderToES);
    await logger.logSystem('Search Service', 'INFO', 'Subscribed to order events for Elasticsearch sync.');
  } catch (err) {
    await logger.logSystem('Search Service', 'ERROR', `Subscription setup failed: ${err.message}`);
    throw err;
  }
}

module.exports = {
  start,
};
