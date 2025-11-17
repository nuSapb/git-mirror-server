const cron = require('node-cron');
const gitService = require('./gitService');
const logger = require('./logger');

// In-memory storage for sync status and logs
const syncStatus = new Map();
const syncLogs = [];
const MAX_SYNC_LOGS = parseInt(process.env.MAX_SYNC_LOGS) || 100;

class SyncScheduler {
  constructor() {
    this.isRunning = false;
    this.cronJob = null;
  }

  start() {
    const cronExpression = process.env.SYNC_INTERVAL || '*/5 * * * *';

    logger.info(`Starting sync scheduler with cron: ${cronExpression}`);

    this.cronJob = cron.schedule(cronExpression, () => {
      this.syncAllRepositories();
    });

    // Initial sync on startup
    setTimeout(() => {
      this.syncAllRepositories();
    }, 5000);
  }

  stop() {
    if (this.cronJob) {
      this.cronJob.stop();
      logger.info('Sync scheduler stopped');
    }
  }

  async syncAllRepositories() {
    if (this.isRunning) {
      logger.warn('Sync already in progress, skipping...');
      return;
    }

    this.isRunning = true;
    const syncStartTime = new Date();

    logger.info('Starting scheduled sync for all repositories');

    try {
      const repos = await gitService.listRepositories();

      for (const repo of repos) {
        await this.syncRepository(repo.name);
      }

      const duration = Date.now() - syncStartTime.getTime();
      logger.info(`Completed sync for ${repos.length} repositories in ${duration}ms`);

    } catch (err) {
      logger.error('Error during scheduled sync:', err);
    } finally {
      this.isRunning = false;
    }
  }

  async syncRepository(repoName) {
    // Update status to syncing
    this.updateStatus(repoName, 'syncing');

    const logEntry = {
      id: Date.now() + '-' + repoName,
      repository: repoName,
      timestamp: new Date().toISOString(),
      status: 'syncing',
      duration: null,
      message: 'Sync in progress...'
    };

    try {
      const result = await gitService.syncRepository(repoName);

      logEntry.status = result.success ? 'success' : 'error';
      logEntry.duration = result.duration;
      logEntry.message = result.message;

      this.updateStatus(repoName, result.success ? 'success' : 'error', result.message);

    } catch (err) {
      logEntry.status = 'error';
      logEntry.message = err.message;

      this.updateStatus(repoName, 'error', err.message);
    }

    this.addLogEntry(logEntry);
    return logEntry;
  }

  updateStatus(repoName, status, message = '') {
    syncStatus.set(repoName, {
      status,
      lastSync: new Date().toISOString(),
      message
    });
  }

  getStatus(repoName) {
    return syncStatus.get(repoName) || {
      status: 'unknown',
      lastSync: null,
      message: 'Never synced'
    };
  }

  getAllStatuses() {
    const statuses = {};
    for (const [name, status] of syncStatus.entries()) {
      statuses[name] = status;
    }
    return statuses;
  }

  addLogEntry(entry) {
    syncLogs.unshift(entry);

    // Keep only the last MAX_SYNC_LOGS entries
    if (syncLogs.length > MAX_SYNC_LOGS) {
      syncLogs.splice(MAX_SYNC_LOGS);
    }
  }

  getLogs(options = {}) {
    const { repoName, limit = 50 } = options;

    let filteredLogs = syncLogs;

    if (repoName) {
      filteredLogs = syncLogs.filter(log => log.repository === repoName);
    }

    return filteredLogs.slice(0, limit);
  }

  isCurrentlyRunning() {
    return this.isRunning;
  }
}

const scheduler = new SyncScheduler();

function startSyncScheduler() {
  scheduler.start();
}

function stopSyncScheduler() {
  scheduler.stop();
}

module.exports = {
  startSyncScheduler,
  stopSyncScheduler,
  scheduler
};
