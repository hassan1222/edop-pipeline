import React from 'react';
import GlassCard from '../../components/common/GlassCard';
import Button from '../../components/common/Button';

function StreamMonitor({ logs, onClearLogs }) {
  return (
    <GlassCard style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ marginBottom: '0.75rem', color: 'var(--color-accent)' }}>
        Pipeline Stream Monitor
      </h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1rem' }}>
        Consolidated tracking of asynchronous messaging traffic and status updates.
      </p>
      <div className="log-monitor" style={{ flexGrow: 1 }}>
        {logs.map((log, i) => (
          <div key={i} className="log-entry">
            <span className="log-time">[{log.time}]</span>
            <span className={`log-tag ${log.tag}`}>{log.tag}</span>
            <span>{log.msg}</span>
          </div>
        ))}
      </div>
      <Button 
        variant="secondary"
        style={{ marginTop: '1rem', width: '100%', fontSize: '0.8rem', padding: '0.5rem' }} 
        onClick={onClearLogs}
      >
        Clear Console Logs
      </Button>
    </GlassCard>
  );
}

export default StreamMonitor;
