import React from 'react';
import Button from '../../components/common/Button';
import InputField from '../../components/common/InputField';

function CheckoutPanel({
  selectedProduct,
  orderQuantity,
  setOrderQuantity,
  onPlaceOrder,
  onCancel
}) {
  return (
    <div 
      style={{ marginTop: '2rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem' }} 
      className="pulse-animation"
    >
      <h3 style={{ color: 'var(--color-primary-light)', marginBottom: '1.25rem', fontSize: '1.15rem' }}>
        Configure Transaction: {selectedProduct.name}
      </h3>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <InputField
          label="Purchase Quantity"
          type="number"
          min="1"
          max={selectedProduct.stock_level}
          value={orderQuantity}
          onChange={(e) => setOrderQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
          style={{ margin: 0, flex: 1, minWidth: '120px' }}
        />
        <div style={{ flex: 1, paddingBottom: '0.5rem', minWidth: '150px' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Cost:</span>
          <strong style={{ fontSize: '1.35rem', color: 'white', marginLeft: '0.5rem', fontFamily: 'var(--font-title)' }}>
            ${(selectedProduct.price * orderQuantity).toFixed(2)}
          </strong>
        </div>
        <Button onClick={onPlaceOrder} style={{ height: '40px' }}>Submit Order</Button>
        <Button variant="secondary" onClick={onCancel} style={{ height: '40px' }}>Cancel</Button>
      </div>

      {/* Professional Diagnostics Box */}
      <div className="diagnostic-alert">
        <div className="diagnostic-title">
          <svg style={{ width: '12px', height: '12px', fill: 'currentColor' }} viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
          </svg>
          Saga Failure Testing Scenarios
        </div>
        <div className="diagnostic-text">
          To test distributed transaction compensation (Saga Rollback), set the quantity to exactly <strong>3 units</strong> or select <strong>Ergonomic Office Chair</strong> (Product ID 5). 
          This simulates a downstream payment processor decline, triggering automatic stock restoration.
        </div>
      </div>
    </div>
  );
}

export default CheckoutPanel;
