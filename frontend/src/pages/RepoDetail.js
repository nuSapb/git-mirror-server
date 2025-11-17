import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import CommitList from '../components/CommitList';
import StatusBadge from '../components/StatusBadge';
import SyncLogList from '../components/SyncLogList';
import { getRepoCommits, getSyncStatus, getSyncLogs, triggerSync } from '../services/api';

function RepoDetail() {
  const { name } = useParams();
  const [commits, setCommits] = useState([]);
  const [syncStatus, setSyncStatus] = useState(null);
  const [syncLogs, setSyncLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState('commits');

  const fetchData = useCallback(async () => {
    try {
      const [commitsData, statusData, logsData] = await Promise.all([
        getRepoCommits(name, 50),
        getSyncStatus(name),
        getSyncLogs(name, 20)
      ]);

      setCommits(commitsData);
      setSyncStatus(statusData);
      setSyncLogs(logsData);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch repository data');
    } finally {
      setLoading(false);
    }
  }, [name]);

  useEffect(() => {
    fetchData();

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await triggerSync(name);
      setTimeout(fetchData, 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Sync failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading repository details...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="breadcrumbs">
        <Link to="/">Repositories</Link>
        <span>/</span>
        <span>{name}</span>
      </div>

      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">{name}</h1>
            <p className="page-subtitle">
              <StatusBadge status={syncStatus?.status || 'unknown'} />
              <span style={{ marginLeft: '12px' }}>
                Last sync: {formatDate(syncStatus?.lastSync)}
              </span>
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={handleSync}
            disabled={isSyncing}
          >
            {isSyncing ? 'Syncing...' : 'Sync Now'}
          </button>
        </div>
      </div>

      {error && (
        <div className="error" style={{ marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div style={{ marginBottom: '16px' }}>
        <button
          className={`btn ${activeTab === 'commits' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('commits')}
          style={{ marginRight: '8px' }}
        >
          Commits ({commits.length})
        </button>
        <button
          className={`btn ${activeTab === 'sync-history' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('sync-history')}
        >
          Sync History ({syncLogs.length})
        </button>
      </div>

      {activeTab === 'commits' && (
        <CommitList commits={commits} repoName={name} />
      )}

      {activeTab === 'sync-history' && (
        <SyncLogList logs={syncLogs} />
      )}
    </div>
  );
}

export default RepoDetail;
