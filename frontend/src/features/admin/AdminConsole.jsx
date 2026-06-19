import React, { useState, useEffect } from 'react';
import GlassCard from '../../components/common/GlassCard';
import Button from '../../components/common/Button';
import InventoryTable from './InventoryTable';
import { API_BASE } from '../../config';

function AdminConsole({ inventory, onRefresh, token }) {
  const [activeSubTab, setActiveSubTab] = useState('inventory');
  const [systemLogs, setSystemLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const fetchSystemLogs = async () => {
    if (!token) return;
    setLoadingLogs(true);
    try {
      const res = await fetch(`${API_BASE}/logs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSystemLogs(data);
      }
    } catch (err) {
      console.error('Error fetching system logs:', err);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (activeSubTab === 'inventory') {
      onRefresh();
    } else if (activeSubTab === 'logs') {
      fetchSystemLogs();
    }
  }, [activeSubTab, onRefresh]);

  return (
    <GlassCard>
      {/* Sub tabs header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        paddingBottom: '0.75rem'
      }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            onClick={() => setActiveSubTab('inventory')}
            style={{
              background: 'none',
              border: 'none',
              color: activeSubTab === 'inventory' ? 'var(--color-accent)' : 'var(--text-muted)',
              borderBottom: activeSubTab === 'inventory' ? '2px solid var(--color-accent)' : 'none',
              paddingBottom: '0.4rem',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            Database Stock Metrics
          </button>
          <button 
            onClick={() => setActiveSubTab('logs')}
            style={{
              background: 'none',
              border: 'none',
              color: activeSubTab === 'logs' ? 'var(--color-accent)' : 'var(--text-muted)',
              borderBottom: activeSubTab === 'logs' ? '2px solid var(--color-accent)' : 'none',
              paddingBottom: '0.4rem',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            Consolidated System Logs
          </button>
        </div>

        {activeSubTab === 'inventory' ? (
          <Button 
            variant="secondary"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', borderRadius: '6px' }} 
            onClick={onRefresh}
          >
            <svg style={{ width: '12px', height: '12px', marginRight: '0.25rem', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
            </svg>
            Sync Inventory
          </Button>
        ) : (
          <Button 
            variant="secondary"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', borderRadius: '6px' }} 
            onClick={fetchSystemLogs}
            disabled={loadingLogs}
          >
            <svg style={{ width: '12px', height: '12px', marginRight: '0.25rem', fill: 'currentColor', animation: loadingLogs ? 'spin 1s linear infinite' : 'none' }} viewBox="0 0 24 24">
              <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
            </svg>
            Refresh Logs
          </Button>
        )}
      </div>

      {activeSubTab === 'inventory' ? (
        <>
          <InventoryTable inventory={inventory} />
          
          <div className="diagnostic-alert" style={{ marginTop: '1.75rem' }}>
            <div className="diagnostic-title" style={{ color: 'var(--color-accent)' }}>
              <svg style={{ width: '12px', height: '12px', fill: 'currentColor' }} viewBox="0 0 24 24">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" />
              </svg>
              System Metadata Specifications
            </div>
            <div className="diagnostic-text">
              Stock levels are synchronized with high-throughput Redis cache nodes. Write operations execute 
              optimistic lock queries checking database row version states to handle concurrency.
            </div>
          </div>
        </>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          {systemLogs.length === 0 ? (
            <div style={{ padding: '2rem', textTransform: 'uppercase', fontSize: '0.8rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              {loadingLogs ? 'Loading logs...' : 'No system logs retrieved yet.'}
            </div>
          ) : (
            <table className="inventory-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem' }}>Timestamp</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem' }}>Service</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem' }}>Level</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem' }}>Message</th>
                </tr>
              </thead>
              <tbody>
                {systemLogs.map((log) => {
                  let levelColor = '#60a5fa'; // INFO - light blue
                  let levelBg = 'rgba(59, 130, 246, 0.1)';
                  
                  if (log.level === 'WARN') {
                    levelColor = '#fbbf24'; // yellow
                    levelBg = 'rgba(245, 158, 11, 0.1)';
                  } else if (log.level === 'ERROR') {
                    levelColor = '#f87171'; // red
                    levelBg = 'rgba(239, 68, 68, 0.1)';
                  }

                  return (
                    <tr key={log.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem', fontWeight: '500' }}>
                        {log.service}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem' }}>
                        <span style={{
                          padding: '0.15rem 0.45rem',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          color: levelColor,
                          background: levelBg
                        }}>
                          {log.level}
                        </span>
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem', color: 'rgba(255, 255, 255, 0.85)' }}>
                        {log.message}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </GlassCard>
  );
}

export default AdminConsole;
