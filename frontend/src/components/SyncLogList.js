import React from 'react';
import StatusBadge from './StatusBadge';

function SyncLogList({ logs }) {
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const formatDuration = (ms) => {
    if (!ms) return '-';
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  if (!logs || logs.length === 0) {
    return (
      <div className="empty-state">
        <h3>No sync logs available</h3>
        <p>Sync logs will appear here after repositories are synchronized.</p>
      </div>
    );
  }

  return (
    <div className="log-list">
      {logs.map((log) => (
        <div key={log.id} className="log-item">
          <div className="log-repo">{log.repository}</div>
          <div className="log-timestamp">{formatTimestamp(log.timestamp)}</div>
          <div className="log-duration">{formatDuration(log.duration)}</div>
          <StatusBadge status={log.status} />
        </div>
      ))}
    </div>
  );
}

export default SyncLogList;
