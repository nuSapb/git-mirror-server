import React from 'react';

function StatusBadge({ status }) {
  const getStatusInfo = (status) => {
    switch (status) {
      case 'success':
        return { icon: '🟢', text: 'Synced', className: 'status-success' };
      case 'error':
        return { icon: '🔴', text: 'Error', className: 'status-error' };
      case 'syncing':
        return { icon: '🟡', text: 'Syncing', className: 'status-syncing' };
      default:
        return { icon: '⚪', text: 'Unknown', className: 'status-unknown' };
    }
  };

  const { icon, text, className } = getStatusInfo(status);

  return (
    <span className={`status-badge ${className}`}>
      {icon} {text}
    </span>
  );
}

export default StatusBadge;
