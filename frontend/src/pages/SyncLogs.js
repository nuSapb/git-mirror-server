import React, { useState, useEffect, useCallback } from 'react';
import SyncLogList from '../components/SyncLogList';
import { getSyncLogs, triggerSyncAll } from '../services/api';

function SyncLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const fetchLogs = useCallback(async () => {
    try {
      const data = await getSyncLogs(null, 100);
      setLogs(data);
      setError(null);
      setLastRefresh(new Date());
    } catch (err) {
      setError(err.message || 'Failed to fetch sync logs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchLogs, 30000);
    return () => clearInterval(interval);
  }, [fetchLogs]);

  const handleSyncAll = async () => {
    setIsSyncingAll(true);
    try {
      await triggerSyncAll();
      setTimeout(fetchLogs, 2000);
    } catch (err) {
      if (err.response?.status === 409) {
        setError('A sync operation is already in progress');
      } else {
        setError(err.response?.data?.message || 'Failed to start sync');
      }
    } finally {
      setIsSyncingAll(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading sync logs...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">Sync Logs</h1>
            <p className="page-subtitle">
              Last {logs.length} synchronization events
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="refresh-indicator">
              <span className="refresh-dot"></span>
              Last refresh: {lastRefresh.toLocaleTimeString()}
            </div>
            <button
              className="btn btn-primary"
              onClick={handleSyncAll}
              disabled={isSyncingAll}
            >
              {isSyncingAll ? 'Starting...' : 'Sync All Repos'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="error" style={{ marginBottom: '16px' }}>
          {error}
          <button
            style={{ marginLeft: '8px' }}
            onClick={() => setError(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      <SyncLogList logs={logs} />
    </div>
  );
}

export default SyncLogs;
