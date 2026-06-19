const { rabbitmq, logger } = require('shared');
const paymentService = require('../services/payment');

async function handleOrderValidated(event) {
  const { orderId, productId, quantity, totalPrice, username } = event;
  try {
    await paymentService.processPaymentWithRetry(orderId, productId, quantity, totalPrice, username || 'guest', 1);
  } catch (err) {
    await logger.logSystem('Payment Service', 'ERROR', `Error during payment process for order ${orderId}: ${err.message}`);
    throw err;
  }
}

async function start() {
  try {
    await rabbitmq.subscribeEvent('payment-order-validated-queue', ['order.validated'], handleOrderValidated);
    await logger.logSystem('Payment Service', 'INFO', 'Subscribed to order.validated event.');
  } catch (err) {
    await logger.logSystem('Payment Service', 'ERROR', `Subscription setup failed: ${err.message}`);
    throw err;
  }
}

module.exports = {
  start,
};
