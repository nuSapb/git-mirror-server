import React, { useState, useEffect, useCallback } from 'react';
import RepoCard from '../components/RepoCard';
import { getRepositories } from '../services/api';

const REFRESH_INTERVAL = parseInt(process.env.REACT_APP_REFRESH_INTERVAL) || 30000;

function Home() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const fetchRepos = useCallback(async () => {
    try {
      const data = await getRepositories();
      setRepos(data);
      setError(null);
      setLastRefresh(new Date());
    } catch (err) {
      setError(err.message || 'Failed to fetch repositories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRepos();

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchRepos, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchRepos]);

  const handleSyncComplete = () => {
    // Refresh after a short delay to get updated status
    setTimeout(fetchRepos, 1000);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading repositories...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">Repositories</h1>
            <p className="page-subtitle">
              {repos.length} {repos.length === 1 ? 'repository' : 'repositories'} mirrored
            </p>
          </div>
          <div className="refresh-indicator">
            <span className="refresh-dot"></span>
            Auto-refresh: {Math.round(REFRESH_INTERVAL / 1000)}s
            <span style={{ marginLeft: '8px' }}>
              Last: {lastRefresh.toLocaleTimeString()}
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="error" style={{ marginBottom: '16px' }}>
          {error}
        </div>
      )}

      {repos.length === 0 ? (
        <div className="empty-state">
          <h3>No repositories found</h3>
          <p>Add Git repositories to the mirror server to see them here.</p>
        </div>
      ) : (
        <div className="repo-grid">
          {repos.map((repo) => (
            <RepoCard
              key={repo.name}
              repo={repo}
              onSyncComplete={handleSyncComplete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;
