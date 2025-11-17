const simpleGit = require('simple-git');
const path = require('path');
const fs = require('fs').promises;
const logger = require('./logger');

const REPOS_PATH = process.env.GIT_REPOS_PATH || '/git/repos';

class GitService {
  constructor() {
    this.reposPath = REPOS_PATH;
  }

  async listRepositories() {
    try {
      const entries = await fs.readdir(this.reposPath, { withFileTypes: true });
      const repos = [];

      for (const entry of entries) {
        if (entry.isDirectory() && entry.name.endsWith('.git')) {
          const repoName = entry.name.replace('.git', '');
          const repoPath = path.join(this.reposPath, entry.name);

          try {
            const git = simpleGit(repoPath);
            const isBare = await this.isBareRepo(repoPath);

            repos.push({
              name: repoName,
              path: repoPath,
              isBare
            });
          } catch (err) {
            logger.warn(`Error checking repo ${repoName}:`, err.message);
          }
        }
      }

      return repos;
    } catch (err) {
      logger.error('Error listing repositories:', err);
      throw err;
    }
  }

  async isBareRepo(repoPath) {
    try {
      const configPath = path.join(repoPath, 'config');
      const content = await fs.readFile(configPath, 'utf-8');
      return content.includes('bare = true');
    } catch {
      return false;
    }
  }

  async getCommits(repoName, options = {}) {
    const repoPath = path.join(this.reposPath, `${repoName}.git`);
    const git = simpleGit(repoPath);

    const { limit = 50, branch = 'HEAD' } = options;

    try {
      const log = await git.log({
        maxCount: limit,
        [branch]: null
      });

      return log.all.map(commit => ({
        hash: commit.hash,
        shortHash: commit.hash.substring(0, 7),
        author: commit.author_name,
        email: commit.author_email,
        date: commit.date,
        message: commit.message,
        body: commit.body
      }));
    } catch (err) {
      logger.error(`Error getting commits for ${repoName}:`, err);
      throw err;
    }
  }

  async getCommitDiff(repoName, commitHash) {
    const repoPath = path.join(this.reposPath, `${repoName}.git`);
    const git = simpleGit(repoPath);

    try {
      const diff = await git.show([commitHash, '--stat', '--patch']);
      return diff;
    } catch (err) {
      logger.error(`Error getting diff for ${repoName}/${commitHash}:`, err);
      throw err;
    }
  }

  async getBranches(repoName) {
    const repoPath = path.join(this.reposPath, `${repoName}.git`);
    const git = simpleGit(repoPath);

    try {
      const branches = await git.branch(['-a']);
      return branches.all;
    } catch (err) {
      logger.error(`Error getting branches for ${repoName}:`, err);
      throw err;
    }
  }

  async syncRepository(repoName) {
    const repoPath = path.join(this.reposPath, `${repoName}.git`);
    const git = simpleGit(repoPath);

    const startTime = Date.now();

    try {
      logger.info(`Starting sync for ${repoName}`);

      // Fetch from Azure (origin)
      await git.fetch(['origin', '--prune']);
      logger.info(`Fetched from origin for ${repoName}`);

      // Push all branches and tags to Azure
      await git.push(['origin', '--all']);
      await git.push(['origin', '--tags']);
      logger.info(`Pushed to origin for ${repoName}`);

      const duration = Date.now() - startTime;

      return {
        success: true,
        duration,
        message: `Synced successfully in ${duration}ms`
      };
    } catch (err) {
      const duration = Date.now() - startTime;
      logger.error(`Sync failed for ${repoName}:`, err);

      return {
        success: false,
        duration,
        message: err.message,
        error: err.message
      };
    }
  }

  async createBareRepo(repoName, remoteUrl) {
    const repoPath = path.join(this.reposPath, `${repoName}.git`);

    try {
      await fs.mkdir(repoPath, { recursive: true });
      const git = simpleGit(repoPath);

      await git.init(true);
      await git.addRemote('origin', remoteUrl);

      logger.info(`Created bare repository: ${repoName}`);
      return { success: true, path: repoPath };
    } catch (err) {
      logger.error(`Error creating repo ${repoName}:`, err);
      throw err;
    }
  }
}

module.exports = new GitService();
