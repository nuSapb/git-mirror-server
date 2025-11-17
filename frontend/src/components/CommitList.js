import React from 'react';
import { Link } from 'react-router-dom';

function CommitList({ commits, repoName }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (!commits || commits.length === 0) {
    return (
      <div className="empty-state">
        <h3>No commits found</h3>
        <p>This repository doesn't have any commits yet.</p>
      </div>
    );
  }

  return (
    <div className="commit-list">
      {commits.map((commit) => (
        <div key={commit.hash} className="commit-item">
          <div>
            <Link
              to={`/repo/${repoName}/commit/${commit.hash}`}
              className="commit-message"
            >
              {commit.message}
            </Link>
            <div className="commit-meta">
              {commit.author} committed on {formatDate(commit.date)}
            </div>
          </div>
          <Link
            to={`/repo/${repoName}/commit/${commit.hash}`}
            className="commit-hash"
          >
            {commit.shortHash}
          </Link>
        </div>
      ))}
    </div>
  );
}

export default CommitList;
