import React from 'react';
import { Link } from 'react-router-dom';

function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <h1>
          <Link to="/">Git Mirror Server</Link>
        </h1>
        <nav>
          <Link to="/">Repositories</Link>
          <Link to="/sync-logs">Sync Logs</Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
