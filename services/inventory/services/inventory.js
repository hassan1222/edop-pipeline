const { redis, rabbitmq, metrics, logger } = require('shared');
const inventoryRepository = require('../repositories/inventory');
const { createNotFoundError } = require('../errors');

// Fetch complete inventory levels
async function getInventoryDetails() {
  return await inventoryRepository.getInventoryDetails();
}

// Optimistic lock stock reservation with retries
async function reserveStockOptimistic(productId, quantity, retryCount = 5) {
  for (let attempt = 1; attempt <= retryCount; attempt++) {
    try {
      const invRecord = await inventoryRepository.getProductStockAndVersion(productId);
      if (!invRecord) {
        await logger.logSystem('Inventory Service', 'ERROR', `Product ${productId} not found in inventory.`);
        return false;
      }

      const { stock_level, version } = invRecord;
      if (stock_level < quantity) {
        return false; // Insufficient stock
      }

      const newStock = stock_level - quantity;

      // Update PG using matching version
      const updated = await inventoryRepository.updateStockLevel(productId, newStock, version);
      if (updated) {
        // Sync to Redis cache
        const cacheKey = `inventory:${productId}`;
        await redis.client.set(cacheKey, newStock.toString(), { EX: 3600 });
        return true;
      }

      await logger.logSystem('Inventory Service', 'WARN', `Concurrency conflict on product ${productId} (attempt ${attempt}/${retryCount}). Retrying...`);
      await new Promise(resolve => setTimeout(resolve, Math.random() * 50 + 20));
    } catch (err) {
      await logger.logSystem('Inventory Service', 'ERROR', `DB reservation error on attempt ${attempt}: ${err.message}`);
      if (attempt === retryCount) throw err;
    }
  }
  return false;
}

// Optimistic lock stock release (Saga Rollback) with retries
async function releaseStockOptimistic(productId, quantity, retryCount = 5) {
  for (let attempt = 1; attempt <= retryCount; attempt++) {
    try {
      const invRecord = await inventoryRepository.getProductStockAndVersion(productId);
      if (!invRecord) {
        await logger.logSystem('Inventory Service', 'ERROR', `Product ${productId} not found for rollback.`);
        return false;
      }

      const { stock_level, version } = invRecord;
      const newStock = stock_level + quantity;

      // Update PG using matching version
      const updated = await inventoryRepository.updateStockLevel(productId, newStock, version);
      if (updated) {
        // Sync to Redis cache
        const cacheKey = `inventory:${productId}`;
        await redis.client.set(cacheKey, newStock.toString(), { EX: 3600 });
        return true;
      }

      await logger.logSystem('Inventory Service', 'WARN', `Concurrency conflict on rollback of product ${productId} (attempt ${attempt}/${retryCount}). Retrying...`);
      await new Promise(resolve => setTimeout(resolve, Math.random() * 50 + 20));
    } catch (err) {
      await logger.logSystem('Inventory Service', 'ERROR', `DB release error on attempt ${attempt}: ${err.message}`);
      if (attempt === retryCount) throw err;
    }
  }
  return false;
}

// Event handlers
async function handleOrderCreated(event) {
  const { orderId, productId, quantity, totalPrice, username } = event;
  await logger.logSystem('Inventory Service', 'INFO', `Processing order.created for order ${orderId}, product ${productId}, qty ${quantity}, user ${username || 'guest'}`);

  try {
    // 1. Fast cache check
    const cacheKey = `inventory:${productId}`;
    const cachedStock = await redis.client.get(cacheKey);
    
    if (cachedStock !== null && parseInt(cachedStock, 10) < quantity) {
      await logger.logSystem('Inventory Service', 'INFO', `Redis short-circuit: Out of stock for product ${productId}`);
      await rabbitmq.publishEvent('order.failed', { orderId, reason: 'Out of stock (cached check)', username: username || 'guest' });
      return;
    }

    // 2. Optimistic locking reservation
    const reservationSuccess = await reserveStockOptimistic(productId, quantity);

    if (reservationSuccess) {
      await logger.logSystem('Inventory Service', 'INFO', `Reserved stock successfully for order ${orderId}`);
      await rabbitmq.publishEvent('order.validated', { orderId, productId, quantity, totalPrice, username: username || 'guest' });
    } else {
      await logger.logSystem('Inventory Service', 'INFO', `Failed stock reservation for order ${orderId}`);
      await rabbitmq.publishEvent('order.failed', { orderId, reason: 'Insufficient stock or transaction conflict', username: username || 'guest' });
    }
  } catch (err) {
    await logger.logSystem('Inventory Service', 'ERROR', `Error reserving stock for order ${orderId}: ${err.message}`);
    throw err;
  }
}

async function handlePaymentFailed(event) {
  const { orderId, productId, quantity } = event;
  await logger.logSystem('Inventory Service', 'INFO', `Saga Rollback: payment.failed received for order ${orderId}. Restoring stock...`);

  try {
    const rollbackSuccess = await releaseStockOptimistic(productId, quantity);
    if (rollbackSuccess) {
      await logger.logSystem('Inventory Service', 'INFO', `Rollback Success: Restored ${quantity} units for product ${productId} (order ${orderId})`);
      metrics.inventoryRollbackCounter.labels('payment_failed').inc();
    } else {
      await logger.logSystem('Inventory Service', 'ERROR', `Rollback Failure for order ${orderId}. manual audit required.`);
      metrics.inventoryRollbackCounter.labels('rollback_failed').inc();
    }
  } catch (err) {
    await logger.logSystem('Inventory Service', 'ERROR', `Error during rollback of order ${orderId}: ${err.message}`);
    throw err;
  }
}

module.exports = {
  getInventoryDetails,
  reserveStockOptimistic,
  releaseStockOptimistic,
  handleOrderCreated,
  handlePaymentFailed,
};
