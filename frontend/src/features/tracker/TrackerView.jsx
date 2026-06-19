import React from 'react';
import GlassCard from '../../components/common/GlassCard';
import OrderCard from './OrderCard';

function TrackerView({ trackedOrders }) {
  return (
    <GlassCard>
      <h2 style={{ marginBottom: '1.5rem' }}>Transaction Pipeline Tracker</h2>
      {trackedOrders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3.5rem 2rem' }}>
          <svg style={{ width: '40px', height: '40px', fill: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.5 }} viewBox="0 0 24 24">
            <path d="M19 8H5c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm0 12H5V10h14v10zm-6-2h-2v-2h2v2zm0-4h-2V7h2v7z" />
          </svg>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No active transactions found in this session. Configure and submit an order in the product catalog.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {trackedOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </GlassCard>
  );
}

export default TrackerView;
