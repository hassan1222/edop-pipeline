const { rabbitmq } = require('shared');

async function publishOrderCreated(orderId, productId, quantity, totalPrice, clientToken, username) {
  const eventPayload = {
    orderId,
    productId,
    quantity,
    totalPrice,
    clientToken,
    username,
    timestamp: new Date().toISOString(),
  };

  await rabbitmq.publishEvent('order.created', eventPayload);
}

module.exports = {
  publishOrderCreated,
};
