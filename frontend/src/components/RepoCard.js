import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { triggerSync } from '../services/api';

function RepoCard({ repo, onSyncComplete }) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState(null);

  const handleSync = async () => {
    setIsSyncing(true);
    setError(null);

    try {
      await triggerSync(repo.name);
      if (onSyncComplete) {
        onSyncComplete();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Sync failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div className="repo-card">
      <Link to={`/repo/${repo.name}`} className="repo-name">
        {repo.name}
      </Link>

      <div className="repo-meta">
        <div>
          <StatusBadge status={repo.syncStatus?.status || 'unknown'} />
        </div>
        <div style={{ marginTop: '4px' }}>
          Last sync: {formatDate(repo.syncStatus?.lastSync)}
        </div>
        {repo.syncStatus?.message && (
          <div style={{ marginTop: '4px', fontSize: '12px', color: '#57606a' }}>
            {repo.syncStatus.message.substring(0, 100)}
            {repo.syncStatus.message.length > 100 ? '...' : ''}
          </div>
        )}
      </div>

      <div className="repo-actions">
        <button
          className="btn btn-primary"
          onClick={handleSync}
          disabled={isSyncing}
        >
          {isSyncing ? 'Syncing...' : 'Sync Now'}
        </button>
        <Link to={`/repo/${repo.name}`} className="btn btn-secondary">
          View Details
        </Link>
      </div>

      {error && (
        <div className="error" style={{ marginTop: '8px' }}>
          {error}
        </div>
      )}
    </div>
  );
}

export default RepoCard;
