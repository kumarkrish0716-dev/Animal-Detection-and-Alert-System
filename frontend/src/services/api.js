import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Detections ───────────────────────────────────────────────────────────────
export const fetchDetections = (params = {}) =>
  api.get('/api/detections', { params }).then((r) => r.data);

export const fetchDetection = (id) =>
  api.get(`/api/detections/${id}`).then((r) => r.data);

export const createDetection = (payload) =>
  api.post('/api/detections', payload).then((r) => r.data);

export const deleteDetection = (id) =>
  api.delete(`/api/detections/${id}`).then((r) => r.data);

// ─── Analytics ────────────────────────────────────────────────────────────────
export const fetchAnalyticsSummary = () =>
  api.get('/api/analytics/summary').then((r) => r.data);

export const fetchTrends = (days = 7) =>
  api.get('/api/analytics/trends', { params: { days } }).then((r) => r.data);

// ─── System ───────────────────────────────────────────────────────────────────
export const postHeartbeat = (nodeId, status) =>
  api.post('/api/heartbeat', { node_id: nodeId, status }).then((r) => r.data);

export const fetchHealth = () =>
  api.get('/api/health').then((r) => r.data);

export default api;
