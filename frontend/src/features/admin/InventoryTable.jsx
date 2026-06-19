import React from 'react';

function InventoryTable({ inventory }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Product ID</th>
          <th>Product Name</th>
          <th>Current Stock</th>
          <th>OCC Version</th>
          <th>Last Updated</th>
        </tr>
      </thead>
      <tbody>
        {inventory.map(item => (
          <tr key={item.product_id}>
            <td>{item.product_id}</td>
            <td><strong>{item.product_name}</strong></td>
            <td style={{ color: item.stock_level > 5 ? 'var(--color-success)' : 'var(--color-danger)', fontWeight: 'bold' }}>
              {item.stock_level}
            </td>
            <td>v{item.version}</td>
            <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {new Date(item.updated_at).toLocaleString()}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default InventoryTable;
