import React from 'react';
import GlassCard from '../../components/common/GlassCard';
import Badge from '../../components/common/Badge';

function SearchResultCard({ hit, searchType }) {
  return (
    <GlassCard style={{ padding: '1rem', background: 'rgba(0, 0, 0, 0.15)' }}>
      {searchType === 'products' ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ color: 'white', fontWeight: 600 }}>{hit.name}</strong>
          <span style={{ color: 'var(--color-primary-light)', fontWeight: 700 }}>
            ${parseFloat(hit.price).toFixed(2)}
          </span>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <strong style={{ color: 'white', fontWeight: 600 }}>{hit.product_name}</strong>
            <Badge status={hit.status || 'Received'} />
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
            ID: {hit.id}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-label)', marginTop: '0.2rem' }}>
            Amount: ${parseFloat(hit.total_price).toFixed(2)} | Quantity: {hit.quantity}
          </div>
        </div>
      )}
    </GlassCard>
  );
}

export default SearchResultCard;
