const { db } = require('shared');

async function createOrder(orderId, clientToken, productId, quantity, totalPrice, username) {
  const result = await db.query(
    'INSERT INTO orders (id, client_token, product_id, quantity, total_price, status, username) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
    [orderId, clientToken, productId, quantity, totalPrice, 'Received', username || 'guest']
  );
  return result.rows[0];
}

async function getOrderById(id) {
  const result = await db.query(
    'SELECT o.*, p.name as product_name FROM orders o JOIN products p ON o.product_id = p.id WHERE o.id = $1',
    [id]
  );
  return result.rowCount > 0 ? result.rows[0] : null;
}

async function updateOrderStatus(orderId, status) {
  const result = await db.query(
    'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
    [status, orderId]
  );
  return result.rowCount > 0 ? result.rows[0] : null;
}

module.exports = {
  createOrder,
  getOrderById,
  updateOrderStatus,
};
