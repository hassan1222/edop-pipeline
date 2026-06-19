const { db } = require('shared');

async function getAllProducts() {
  const result = await db.query(
    'SELECT p.*, i.stock_level FROM products p JOIN inventory i ON p.id = i.product_id ORDER BY p.id'
  );
  return result.rows;
}

async function getProductById(id) {
  const result = await db.query('SELECT * FROM products WHERE id = $1', [id]);
  return result.rowCount > 0 ? result.rows[0] : null;
}

module.exports = {
  getAllProducts,
  getProductById,
};
