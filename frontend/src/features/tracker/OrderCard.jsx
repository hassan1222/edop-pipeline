import React from 'react';
import GlassCard from '../../components/common/GlassCard';
import Badge from '../../components/common/Badge';
import Stepper from './Stepper';

function OrderCard({ order }) {
  // Get status steps for progress indicator
  const getStatusStepIndex = (status) => {
    switch (status) {
      case 'Received': return 0;
      case 'Validated': return 1;
      case 'Processing': return 2;
      case 'Fulfilled': return 3;
      case 'Failed': return 3; // end step
      default: return 0;
    }
  };

  const stepIndex = getStatusStepIndex(order.status);
  const isFailed = order.status === 'Failed';

  return (
    <GlassCard style={{ borderLeft: `3px solid ${isFailed ? 'var(--color-danger)' : 'var(--color-primary)'}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'white' }}>
            {order.productName}
          </h3>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: '0.2rem' }}>
            Reference ID: {order.id}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <Badge status={order.status} />
          <div style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '0.4rem', color: 'white' }}>
            ${parseFloat(order.totalPrice).toFixed(2)}
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
            Qty: {order.quantity}
          </div>
        </div>
      </div>

      <Stepper stepIndex={stepIndex} isFailed={isFailed} />
    </GlassCard>
  );
}

export default OrderCard;
