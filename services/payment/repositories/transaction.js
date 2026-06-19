const { db } = require('shared');

async function logTransaction(orderId, amount, status, retryCount) {
  const result = await db.query(
    'INSERT INTO transactions (order_id, amount, status, retry_count) VALUES ($1, $2, $3, $4) RETURNING *',
    [orderId, amount, status, retryCount]
  );
  return result.rows[0];
}

module.exports = {
  logTransaction,
};
