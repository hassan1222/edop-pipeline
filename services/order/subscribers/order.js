const { rabbitmq, metrics, logger } = require('shared');
const orderRepository = require('../repositories/order');

async function handleStatusUpdateEvent(event, routingKey) {
  const { orderId } = event;
  if (!orderId) return;

  let newStatus = 'Received';
  if (routingKey === 'order.validated') {
    newStatus = 'Processing';
  } else if (routingKey === 'order.fulfilled') {
    newStatus = 'Fulfilled';
  } else if (routingKey === 'order.failed' || routingKey === 'payment.failed') {
    newStatus = 'Failed';
  }

  try {
    await orderRepository.updateOrderStatus(orderId, newStatus);
    await logger.logSystem('Order Service', 'INFO', `Updated order ${orderId} status to: ${newStatus}`);
    
    // Increment Prometheus counter
    metrics.ordersCounter.labels(newStatus).inc();
  } catch (err) {
    await logger.logSystem('Order Service', 'ERROR', `Failed to update order status for ${orderId}: ${err.message}`);
    throw err;
  }
}

async function start() {
  try {
    await rabbitmq.subscribeEvent('order-status-update-queue', [
      'order.validated',
      'order.failed',
      'order.fulfilled',
      'payment.failed',
    ], handleStatusUpdateEvent);
    await logger.logSystem('Order Service', 'INFO', 'Subscribed to order status update topics.');
  } catch (err) {
    await logger.logSystem('Order Service', 'ERROR', `Subscription failed: ${err.message}`);
    throw err;
  }
}

module.exports = {
  start,
};
