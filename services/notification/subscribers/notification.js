const { rabbitmq, logger, db, redis } = require('shared');
const notificationService = require('../services/notification');

async function handleOrderEvent(event, routingKey) {
  const { orderId, productId, quantity, totalPrice, reason, username } = event;
  const targetUser = username || 'guest';
  
  await logger.logSystem('Notification Service', 'INFO', `Event: ${routingKey}, Order: ${orderId}, User: ${targetUser}`);

  let subject = '';
  let htmlContent = '';
  let textContent = '';

  switch (routingKey) {
    case 'order.created':
      subject = `Order Received: #${orderId}`;
      textContent = `Your order for product ID ${productId} (Qty: ${quantity}) has been received. Total: $${totalPrice}`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
          <h2 style="color: #4A90E2;">Order Received!</h2>
          <p>Thank you for your purchase. We are processing your order:</p>
          <ul>
            <li><strong>Order ID:</strong> ${orderId}</li>
            <li><strong>Product ID:</strong> ${productId}</li>
            <li><strong>Quantity:</strong> ${quantity}</li>
            <li><strong>Total Price:</strong> $${totalPrice}</li>
          </ul>
        </div>
      `;
      break;

    case 'order.validated':
      subject = `Order Validated: #${orderId}`;
      textContent = `Inventory has been reserved for order ${orderId}. Moving to payment processing.`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
          <h2 style="color: #2ECC71;">Inventory Reserved</h2>
          <p>Stock has been reserved for Order ID: ${orderId}</p>
        </div>
      `;
      break;

    case 'order.fulfilled':
      subject = `Order Fulfilled successfully!: #${orderId}`;
      textContent = `Payment succeeded! Your order ${orderId} is now fulfilled.`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
          <h2 style="color: #27AE60;">Order Fulfilled! 🎉</h2>
          <p>Success! Your payment was verified and your order is complete.</p>
        </div>
      `;
      break;

    case 'order.failed':
      subject = `Order Failed: #${orderId}`;
      textContent = `Your order ${orderId} could not be completed. Reason: ${reason || 'Out of stock'}`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
          <h2 style="color: #E74C3C;">Order Failed</h2>
          <p>We regret to inform you that your order could not be completed: ${reason || 'Out of stock'}</p>
        </div>
      `;
      break;

    case 'payment.failed':
      subject = `Payment Failed - Order Cancelled: #${orderId}`;
      textContent = `Payment failed for order ${orderId}. Order cancelled and stock released.`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
          <h2 style="color: #C0392B;">Payment Declined</h2>
          <p>Payment failed for Order ID: ${orderId}. The order has been cancelled.</p>
        </div>
      `;
      break;
  }

  try {
    // 1. Fetch user preferences from Database
    const prefResult = await db.query(
      'SELECT email_enabled, push_enabled FROM user_preferences WHERE username = $1',
      [targetUser]
    );

    let emailEnabled = true;
    let pushEnabled = true;

    if (prefResult.rowCount > 0) {
      emailEnabled = prefResult.rows[0].email_enabled;
      pushEnabled = prefResult.rows[0].push_enabled;
    }

    await logger.logSystem(
      'Notification Service',
      'INFO',
      `Notification settings for ${targetUser} -> Email: ${emailEnabled}, Push: ${pushEnabled}`
    );

    // 2. Email Notification Channel
    if (emailEnabled) {
      await notificationService.sendNotification(subject, textContent, htmlContent);
      await logger.logSystem('Notification Service', 'INFO', `Email notification sent for order ${orderId}`);
    } else {
      await logger.logSystem('Notification Service', 'INFO', `Email notification skipped for user ${targetUser} (disabled in preferences)`);
    }

    // 3. Push Notification Channel (Dispatched alongside email or based on preferences)
    if (pushEnabled) {
      await notificationService.sendPushNotification(targetUser, subject, textContent);
      await logger.logSystem('Notification Service', 'INFO', `Push notification persisted for order ${orderId}`);
    } else {
      await logger.logSystem('Notification Service', 'INFO', `Push notification skipped for user ${targetUser} (disabled in preferences)`);
    }

  } catch (err) {
    await logger.logSystem('Notification Service', 'ERROR', `Failed to route notifications for order ${orderId}: ${err.message}`);
    throw err;
  }
}

async function start() {
  try {
    await rabbitmq.subscribeEvent('notification-order-events-queue', [
      'order.created',
      'order.validated',
      'order.fulfilled',
      'order.failed',
      'payment.failed'
    ], handleOrderEvent);
    await logger.logSystem('Notification Service', 'INFO', 'Subscribed to order events.');
  } catch (err) {
    await logger.logSystem('Notification Service', 'ERROR', `Subscription failed: ${err.message}`);
    throw err;
  }
}

module.exports = {
  start,
};
