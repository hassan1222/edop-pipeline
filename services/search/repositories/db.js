const { db } = require('shared');

async function getAllProducts() {
  const result = await db.query('SELECT * FROM products');
  return result.rows;
}

async function getOrderDetailsForSync(orderId) {
  const result = await db.query(
    'SELECT o.*, p.name as product_name FROM orders o JOIN products p ON o.product_id = p.id WHERE o.id = $1',
    [orderId]
  );
  return result.rowCount > 0 ? result.rows[0] : null;
}

module.exports = {
  getAllProducts,
  getOrderDetailsForSync,
};
