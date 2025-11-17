import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCommitDiff } from '../services/api';

function CommitDetail() {
  const { name, hash } = useParams();
  const [diff, setDiff] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDiff = async () => {
      try {
        const data = await getCommitDiff(name, hash);
        setDiff(data.diff);
        setError(null);
      } catch (err) {
        setError(err.message || 'Failed to fetch commit diff');
      } finally {
        setLoading(false);
      }
    };

    fetchDiff();
  }, [name, hash]);

  const renderDiff = (diffText) => {
    if (!diffText) return null;

    const lines = diffText.split('\n');
    return lines.map((line, index) => {
      let className = '';
      if (line.startsWith('+') && !line.startsWith('+++')) {
        className = 'diff-line-add';
      } else if (line.startsWith('-') && !line.startsWith('---')) {
        className = 'diff-line-remove';
      }

      return (
        <div key={index} className={className}>
          {line}
        </div>
      );
    });
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading commit details...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="breadcrumbs">
        <Link to="/">Repositories</Link>
        <span>/</span>
        <Link to={`/repo/${name}`}>{name}</Link>
        <span>/</span>
        <span>{hash.substring(0, 7)}</span>
      </div>

      <div className="page-header">
        <h1 className="page-title">Commit {hash.substring(0, 7)}</h1>
        <p className="page-subtitle" style={{ fontFamily: 'JetBrains Mono', fontSize: '12px' }}>
          {hash}
        </p>
      </div>

      {error && (
        <div className="error" style={{ marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div className="diff-view">
        <div className="diff-content">
          {renderDiff(diff)}
        </div>
      </div>
    </div>
  );
}

export default CommitDetail;
