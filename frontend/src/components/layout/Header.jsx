import React from 'react';
import Button from '../common/Button';

function Header({ token, username, role, onLogout }) {
  return (
    <header className="main-header">
      <div className="logo-container">
        <div className="logo-icon">EP</div>
        <div className="logo-text">
          <h1>EDOP PIPELINE</h1>
          <div className="logo-subtitle">Distributed Order Control</div>
        </div>
      </div>
      
      {token ? (
        <div className="user-status">
          <svg style={{ width: '8px', height: '8px', fill: 'var(--color-success)', marginRight: '-0.25rem' }} viewBox="0 0 8 8">
            <circle cx="4" cy="4" r="4" />
          </svg>
          <span>Active Session: <strong>{username}</strong> ({role})</span>
          <Button 
            variant="secondary"
            style={{ padding: '0.25rem 0.65rem', fontSize: '0.75rem', borderRadius: '6px' }} 
            onClick={onLogout}
          >
            Logout
          </Button>
        </div>
      ) : (
        <span className="user-status" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <svg style={{ width: '12px', height: '12px', fill: 'currentColor', marginRight: '0.4rem' }} viewBox="0 0 24 24">
            <path d="M12 2C9.24 2 7 4.24 7 7V10H6C4.9 10 4 10.9 4 12V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V12C20 10.9 19.1 10 18 10H17V7C17 4.24 14.76 2 12 2M12 4C13.66 4 15 5.34 15 7V10H9V7C9 5.34 10.34 4 12 4M6 12H18V20H6V12M12 14C10.9 14 10 14.9 10 16C10 17.1 10.9 18 12 18C13.1 18 14 17.1 14 16C14 14.9 13.1 14 12 14Z" />
          </svg>
          GATEWAY SECURED
        </span>
      )}
    </header>
  );
}

export default Header;
