import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000
});

// Repositories
export const getRepositories = async () => {
  const response = await api.get('/repos');
  return response.data;
};

export const getRepoCommits = async (name, limit = 50, branch = 'HEAD') => {
  const response = await api.get(`/repos/${name}/commits`, {
    params: { limit, branch }
  });
  return response.data;
};

export const getCommitDiff = async (name, hash) => {
  const response = await api.get(`/repos/${name}/commits/${hash}`);
  return response.data;
};

export const getRepoBranches = async (name) => {
  const response = await api.get(`/repos/${name}/branches`);
  return response.data;
};

// Sync
export const triggerSync = async (name) => {
  const response = await api.post(`/repos/${name}/sync`);
  return response.data;
};

export const getSyncStatus = async (name) => {
  const response = await api.get(`/repos/${name}/sync-status`);
  return response.data;
};

export const getSyncLogs = async (repo = null, limit = 50) => {
  const params = { limit };
  if (repo) params.repo = repo;

  const response = await api.get('/sync/logs', { params });
  return response.data;
};

export const getAllSyncStatus = async () => {
  const response = await api.get('/sync/status');
  return response.data;
};

export const triggerSyncAll = async () => {
  const response = await api.post('/sync/all');
  return response.data;
};

export default api;
