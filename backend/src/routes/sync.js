const express = require('express');
const router = express.Router();
const { scheduler } = require('../services/syncScheduler');
const logger = require('../services/logger');

// GET /api/sync/logs - Get sync logs
router.get('/logs', async (req, res, next) => {
  try {
    const { repo, limit = 50 } = req.query;

    const logs = scheduler.getLogs({
      repoName: repo,
      limit: parseInt(limit)
    });

    res.json(logs);
  } catch (err) {
    next(err);
  }
});

// GET /api/sync/status - Get all sync statuses
router.get('/status', async (req, res, next) => {
  try {
    const statuses = scheduler.getAllStatuses();
    res.json({
      isRunning: scheduler.isCurrentlyRunning(),
      repositories: statuses
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/sync/all - Trigger sync for all repositories
router.post('/all', async (req, res, next) => {
  try {
    if (scheduler.isCurrentlyRunning()) {
      return res.status(409).json({
        error: 'Sync already in progress'
      });
    }

    logger.info('Manual sync triggered for all repositories');

    // Start sync in background
    scheduler.syncAllRepositories();

    res.json({
      message: 'Sync started for all repositories',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
