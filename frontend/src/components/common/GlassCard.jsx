import React from 'react';

function GlassCard({ children, className = '', style, onClick, ...props }) {
  const cardClass = `glass-card ${className}`.trim();
  return (
    <div className={cardClass} style={style} onClick={onClick} {...props}>
      {children}
    </div>
  );
}

export default GlassCard;
