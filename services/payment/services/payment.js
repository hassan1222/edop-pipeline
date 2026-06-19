const { rabbitmq, metrics, logger } = require('shared');
const transactionRepository = require('../repositories/transaction');
const config = require('../config');

async function processPaymentWithRetry(orderId, productId, quantity, totalPrice, username, attempt = 1) {
  await logger.logSystem('Payment Service', 'INFO', `Payment processing attempt ${attempt} for order ${orderId} (user: ${username})...`);

  // Simulating payment processing delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Determine if this order should mock fail (quantity 3 or product 5)
  const shouldFail = (quantity === 3 || productId === 5);

  if (shouldFail) {
    await logger.logSystem('Payment Service', 'WARN', `Payment attempt ${attempt} FAILED (Simulated Failure) for order ${orderId}.`);
    metrics.paymentRetriesCounter.labels(orderId).inc();

    if (attempt < config.retryLimit) {
      const backoffDelay = Math.pow(2, attempt) * 1000; // 2s, 4s
      await logger.logSystem('Payment Service', 'INFO', `Retrying in ${backoffDelay / 1000} seconds (Exponential Backoff)...`);
      await new Promise(resolve => setTimeout(resolve, backoffDelay));
      return processPaymentWithRetry(orderId, productId, quantity, totalPrice, username, attempt + 1);
    } else {
      await logger.logSystem('Payment Service', 'ERROR', `Payment failed after ${attempt} attempts for order ${orderId}. Initiating Saga rollback.`);
      
      // 1. Record failed transaction in PostgreSQL via Repository
      await transactionRepository.logTransaction(orderId, totalPrice, 'Failed', attempt);

      // 2. Publish payment.failed rollback event
      await rabbitmq.publishEvent('payment.failed', {
        orderId,
        productId,
        quantity,
        totalPrice,
        username, // pass username for rollback notification preference lookup
        reason: 'Payment processor declined after retries'
      });
      return false;
    }
  }

  // Payment Success
  await logger.logSystem('Payment Service', 'INFO', `Payment SUCCESSFUL for order ${orderId}`);

  // 1. Record successful transaction via Repository
  await transactionRepository.logTransaction(orderId, totalPrice, 'Success', attempt - 1);

  // 2. Publish order.fulfilled event
  await rabbitmq.publishEvent('order.fulfilled', {
    orderId,
    productId,
    quantity,
    totalPrice,
    username // pass username
  });

  // 3. Track revenue in metrics
  metrics.revenueCounter.labels('USD').inc(parseFloat(totalPrice));
  return true;
}

module.exports = {
  processPaymentWithRetry,
};
