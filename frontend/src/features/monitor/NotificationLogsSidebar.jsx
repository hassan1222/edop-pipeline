import React from 'react';
import GlassCard from '../../components/common/GlassCard';

function NotificationLogsSidebar({ notifications, loading }) {
  return (
    <GlassCard style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ marginBottom: '0.75rem', color: 'var(--color-accent)' }}>
        Notification Logs
      </h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1rem' }}>
        Real-time log of your transaction notifications and alerts.
      </p>
      <div className="log-monitor" style={{ flexGrow: 1, overflowY: 'auto', paddingRight: '0.25rem' }}>
        {notifications.length === 0 ? (
          <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            {loading ? 'Loading notifications...' : 'No notifications received yet.'}
          </div>
        ) : (
          notifications.map((n) => (
            <div 
              key={n.id} 
              style={{ 
                marginBottom: '1rem', 
                borderBottom: '1px solid rgba(255, 255, 255, 0.05)', 
                paddingBottom: '0.75rem',
                animation: 'fadeIn 0.3s ease-out'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <strong style={{ fontSize: '0.85rem', color: 'white', fontWeight: 600 }}>{n.title}</strong>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
                  {new Date(n.created_at).toLocaleTimeString()}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.7)', lineHeight: '1.45' }}>
                {n.message}
              </p>
            </div>
          ))
        )}
      </div>
    </GlassCard>
  );
}

export default NotificationLogsSidebar;
