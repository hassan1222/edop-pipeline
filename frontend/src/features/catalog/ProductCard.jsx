import React from 'react';
import GlassCard from '../../components/common/GlassCard';
import Button from '../../components/common/Button';

function ProductCard({ product, onSelect }) {
  const isOutOfStock = product.stock_level <= 0;

  return (
    <GlassCard className="product-card">
      <div>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem', fontWeight: 600 }}>
          {product.name}
        </h3>
        <div className="product-price">${parseFloat(product.price).toFixed(2)}</div>
      </div>
      <div>
        <div className="product-stock" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Availability:</span>
          <span style={{ 
            color: !isOutOfStock ? 'var(--color-success)' : 'var(--color-danger)', 
            fontWeight: 600,
            fontSize: '0.8rem'
          }}>
            {isOutOfStock ? 'Out of Stock' : `${product.stock_level} units`}
          </span>
        </div>
        <Button 
          variant={isOutOfStock ? 'secondary' : 'primary'} 
          style={{ width: '100%', padding: '0.55rem' }}
          disabled={isOutOfStock}
          onClick={onSelect}
        >
          {isOutOfStock ? 'Sold Out' : 'Configure Order'}
        </Button>
      </div>
    </GlassCard>
  );
}

export default ProductCard;
