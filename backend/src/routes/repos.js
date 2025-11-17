const express = require('express');
const router = express.Router();
const gitService = require('../services/gitService');
const { scheduler } = require('../services/syncScheduler');
const logger = require('../services/logger');

// GET /api/repos - List all repositories
router.get('/', async (req, res, next) => {
  try {
    const repos = await gitService.listRepositories();

    // Enrich with sync status
    const enrichedRepos = repos.map(repo => ({
      ...repo,
      syncStatus: scheduler.getStatus(repo.name)
    }));

    res.json(enrichedRepos);
  } catch (err) {
    next(err);
  }
});

// GET /api/repos/:name/commits - Get commits for a repository
router.get('/:name/commits', async (req, res, next) => {
  try {
    const { name } = req.params;
    const { limit = 50, branch = 'HEAD' } = req.query;

    const commits = await gitService.getCommits(name, {
      limit: parseInt(limit),
      branch
    });

    res.json(commits);
  } catch (err) {
    next(err);
  }
});

// GET /api/repos/:name/commits/:hash - Get commit details with diff
router.get('/:name/commits/:hash', async (req, res, next) => {
  try {
    const { name, hash } = req.params;
    const diff = await gitService.getCommitDiff(name, hash);

    res.json({ diff });
  } catch (err) {
    next(err);
  }
});

// GET /api/repos/:name/branches - Get branches for a repository
router.get('/:name/branches', async (req, res, next) => {
  try {
    const { name } = req.params;
    const branches = await gitService.getBranches(name);

    res.json(branches);
  } catch (err) {
    next(err);
  }
});

// POST /api/repos/:name/sync - Trigger manual sync
router.post('/:name/sync', async (req, res, next) => {
  try {
    const { name } = req.params;
    logger.info(`Manual sync triggered for ${name}`);

    const result = await scheduler.syncRepository(name);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/repos/:name/sync-status - Get sync status
router.get('/:name/sync-status', async (req, res, next) => {
  try {
    const { name } = req.params;
    const status = scheduler.getStatus(name);

    res.json(status);
  } catch (err) {
    next(err);
  }
});

// POST /api/repos - Create new repository
router.post('/', async (req, res, next) => {
  try {
    const { name, remoteUrl } = req.body;

    if (!name || !remoteUrl) {
      return res.status(400).json({
        error: 'Missing required fields: name and remoteUrl'
      });
    }

    const result = await gitService.createBareRepo(name, remoteUrl);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
