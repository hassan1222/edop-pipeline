import React from 'react';

function ToggleSwitch({ checked, onChange }) {
  return (
    <label style={{
      position: 'relative',
      display: 'inline-block',
      width: '46px',
      height: '24px',
      cursor: 'pointer'
    }}>
      <input 
        type="checkbox" 
        checked={checked} 
        onChange={(e) => onChange(e.target.checked)} 
        style={{ opacity: 0, width: 0, height: 0 }}
      />
      <span style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: checked ? 'var(--color-accent)' : 'rgba(255, 255, 255, 0.1)',
        transition: '0.3s',
        borderRadius: '24px',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        boxShadow: checked ? '0 0 10px rgba(59, 130, 246, 0.4)' : 'none'
      }}>
        <span style={{
          position: 'absolute',
          content: '""',
          height: '16px',
          width: '16px',
          left: checked ? '24px' : '4px',
          bottom: '3px',
          backgroundColor: '#fff',
          transition: '0.3s',
          borderRadius: '50%',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }} />
      </span>
    </label>
  );
}

export default ToggleSwitch;
