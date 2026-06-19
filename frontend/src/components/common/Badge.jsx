import React from 'react';

function Badge({ status, ...props }) {
  const badgeClass = `badge badge-${status?.toLowerCase() || 'received'}`;
  return (
    <span className={badgeClass} {...props}>
      {status}
    </span>
  );
}

export default Badge;
