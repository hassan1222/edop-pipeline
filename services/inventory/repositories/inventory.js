const { db } = require('shared');

async function getInventoryDetails() {
  const result = await db.query(
    'SELECT i.product_id, p.name as product_name, i.stock_level, i.version, i.updated_at FROM inventory i JOIN products p ON i.product_id = p.id ORDER BY i.product_id'
  );
  return result.rows;
}

async function getProductStockAndVersion(productId) {
  const result = await db.query(
    'SELECT stock_level, version FROM inventory WHERE product_id = $1',
    [productId]
  );
  return result.rowCount > 0 ? result.rows[0] : null;
}

async function updateStockLevel(productId, newStock, version) {
  const result = await db.query(
    'UPDATE inventory SET stock_level = $1, version = version + 1, updated_at = NOW() WHERE product_id = $2 AND version = $3 RETURNING *',
    [newStock, productId, version]
  );
  return result.rowCount > 0 ? result.rows[0] : null;
}

module.exports = {
  getInventoryDetails,
  getProductStockAndVersion,
  updateStockLevel,
};
