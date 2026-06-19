import React from 'react';
import GlassCard from '../../components/common/GlassCard';
import ToggleSwitch from './ToggleSwitch';

function SettingsView({ 
  emailEnabled,
  pushEnabled,
  onUpdatePreference,
  role,
  notifications,
  loadingNotifications
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Preferences Panel */}
      <GlassCard>
        <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-accent)' }}>
          Notification Preferences
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          Select the channels through which you wish to receive distributed transaction status updates.
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Email Switch */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ display: 'block', fontSize: '1.05rem', color: 'white' }}>Email Notifications</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Receive SMTP mail notifications for completed, failed, or rollbacked orders.
              </span>
            </div>
            <ToggleSwitch 
              checked={emailEnabled} 
              onChange={(val) => onUpdatePreference('email', val)} 
            />
          </div>

          {/* Push Switch */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1.25rem' }}>
            <div>
              <strong style={{ display: 'block', fontSize: '1.05rem', color: 'white' }}>Push Notifications</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Receive instant web push notification logs stored on client devices.
              </span>
            </div>
            <ToggleSwitch 
              checked={pushEnabled} 
              onChange={(val) => onUpdatePreference('push', val)} 
            />
          </div>
        </div>
      </GlassCard>

      {/* Admin Notification Logs section */}
      {role === 'admin' && (
        <GlassCard>
          <h2 style={{ marginBottom: '0.5rem', color: 'var(--color-accent)' }}>
            System Notification Logs (Admin)
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Consolidated record of all system notifications dispatched to users.
          </p>
          
          <div style={{ overflowX: 'auto', maxHeight: '350px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {loadingNotifications ? 'Loading notification logs...' : 'No notifications logged.'}
              </div>
            ) : (
              <table className="inventory-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem' }}>Timestamp</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem' }}>User</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem' }}>Title</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem' }}>Message</th>
                  </tr>
                </thead>
                <tbody>
                  {notifications.map((n) => (
                    <tr key={n.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {new Date(n.created_at).toLocaleString()}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem', fontWeight: '500', color: 'white' }}>
                        {n.username}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem', color: 'var(--color-accent)', fontWeight: '600' }}>
                        {n.title}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem', color: 'rgba(255, 255, 255, 0.85)', lineHeight: '1.4' }}>
                        {n.message}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </GlassCard>
      )}
    </div>
  );
}

export default SettingsView;
