import api from './api.js';

export const getAdminDashboard = () =>
  api.get('/admin/dashboard');

export const getAdminAnalytics = (range = '30d') =>
  api.get('/admin/analytics', { params: { range } });

export const getAdminActivity = (limit = 20) =>
  api.get('/admin/activity', { params: { limit } });
