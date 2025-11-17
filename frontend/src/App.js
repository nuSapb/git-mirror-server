import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import RepoDetail from './pages/RepoDetail';
import CommitDetail from './pages/CommitDetail';
import SyncLogs from './pages/SyncLogs';

function App() {
  return (
    <Router>
      <div className="app">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/repo/:name" element={<RepoDetail />} />
            <Route path="/repo/:name/commit/:hash" element={<CommitDetail />} />
            <Route path="/sync-logs" element={<SyncLogs />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
