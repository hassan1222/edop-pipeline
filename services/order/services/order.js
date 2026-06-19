const { v4: uuidv4 } = require('uuid');
const { redis, metrics, logger, db } = require('shared');
const orderRepository = require('../repositories/order');
const productRepository = require('../repositories/product');
const orderPublisher = require('../events/orderPublisher');
const { createNotFoundError, createConflictError } = require('../errors');

async function createOrder(productId, quantity, idempotencyToken, username) {
  const idempotencyKey = `idempotency:${idempotencyToken}`;

  // 1. Check idempotency in Redis
  const cachedResponse = await redis.client.get(idempotencyKey);
  if (cachedResponse) {
    const parsed = JSON.parse(cachedResponse);
    if (parsed.status === 'ProcessingRequest') {
      throw createConflictError('Request is already being processed.');
    }
    await logger.logSystem('Order Service', 'INFO', `Duplicate request detected for token: ${idempotencyToken}`);
    return { data: parsed, isDuplicate: true };
  }

  // 2. Set idempotency token in Redis as 'processing' with 5m TTL
  const setStatus = await redis.client.set(idempotencyKey, JSON.stringify({ status: 'ProcessingRequest' }), {
    NX: true,
    EX: 300,
  });

  if (!setStatus) {
    throw createConflictError('Request is already being processed.');
  }

  try {
    // 3. Fetch product details
    const product = await productRepository.getProductById(productId);
    if (!product) {
      throw createNotFoundError('Product not found.');
    }

    const totalPrice = product.price * quantity;
    const orderId = uuidv4();

    // 4. Persist initial order to Postgres
    await orderRepository.createOrder(orderId, idempotencyToken, productId, quantity, totalPrice, username);
    await logger.logSystem('Order Service', 'INFO', `Persisted order: ${orderId} (Received) for user ${username}`);

    // 5. Publish order.created event to RabbitMQ
    await orderPublisher.publishOrderCreated(orderId, productId, quantity, totalPrice, idempotencyToken, username);

    // 6. Cache success payload in Redis
    const responsePayload = {
      orderId,
      status: 'Received',
      message: 'Order received and is being processed.',
      totalPrice,
    };
    await redis.client.set(idempotencyKey, JSON.stringify(responsePayload), {
      EX: 300,
    });

    // 7. Update metrics
    metrics.ordersCounter.labels('Received').inc();

    return { data: responsePayload, isDuplicate: false };
  } catch (err) {
    // Delete idempotency token on failure
    await redis.client.del(idempotencyKey).catch(() => {});
    throw err;
  }
}

async function getOrderById(id) {
  const order = await orderRepository.getOrderById(id);
  if (!order) {
    throw createNotFoundError('Order not found.');
  }
  return order;
}

async function getPreferences(username) {
  const result = await db.query(
    'SELECT email_enabled, push_enabled FROM user_preferences WHERE username = $1',
    [username]
  );
  if (result.rowCount > 0) {
    return {
      emailEnabled: result.rows[0].email_enabled,
      pushEnabled: result.rows[0].push_enabled,
    };
  }
  // Return defaults if not set
  return { emailEnabled: true, pushEnabled: true };
}

async function updatePreferences(username, preferences) {
  const { emailEnabled, pushEnabled } = preferences;

  await db.query(
    `INSERT INTO user_preferences (username, email_enabled, push_enabled)
     VALUES ($1, $2, $3)
     ON CONFLICT (username)
     DO UPDATE SET email_enabled = EXCLUDED.email_enabled, push_enabled = EXCLUDED.push_enabled`,
    [username, emailEnabled, pushEnabled]
  );
  
  await logger.logSystem(
    'Order Service', 
    'INFO', 
    `Updated preferences for user ${username} (Email: ${emailEnabled}, Push: ${pushEnabled})`
  );

  return { success: true, emailEnabled, pushEnabled };
}

async function getSystemLogs() {
  const result = await db.query(
    'SELECT id, service, level, message, created_at FROM system_logs ORDER BY created_at DESC LIMIT 100'
  );
  return result.rows;
}

async function getNotifications(username, role) {
  let result;
  if (role === 'admin') {
    result = await db.query(
      'SELECT id, username, title, message, created_at FROM push_notifications ORDER BY created_at DESC LIMIT 100'
    );
  } else {
    result = await db.query(
      'SELECT id, username, title, message, created_at FROM push_notifications WHERE username = $1 ORDER BY created_at DESC LIMIT 100',
      [username]
    );
  }
  return result.rows;
}

module.exports = {
  createOrder,
  getOrderById,
  getPreferences,
  updatePreferences,
  getSystemLogs,
  getNotifications,
};
