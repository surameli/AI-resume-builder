import api from './api.js';

export const getAdminDashboard = () =>
  api.get('/admin/dashboard');

export const getAdminAnalytics = (range = '30d') =>
  api.get('/admin/analytics', { params: { range } });

export const getAdminActivity = (limit = 20) =>
  api.get('/admin/activity', { params: { limit } });

export const getAdminUsers = (params) =>
  api.get('/admin/users', { params });

export const getAdminUser = (id) =>
  api.get(`/admin/users/${id}`);

export const updateAdminUserRole = (id, role) =>
  api.patch(`/admin/users/${id}/role`, { role });

export const updateAdminUserStatus = (id, isSuspended) =>
  api.patch(`/admin/users/${id}/status`, { isSuspended });

export const deleteAdminUser = (id) =>
  api.delete(`/admin/users/${id}`);

export const getAdminResumes = (params) =>
  api.get('/admin/resumes', { params });

export const getAdminResume = (id) =>
  api.get(`/admin/resumes/${id}`);

export const deleteAdminResume = (id) =>
  api.delete(`/admin/resumes/${id}`);

export const getAdminCoverLetters = (params) =>
  api.get('/admin/cover-letters', { params });

export const getAdminCoverLetter = (id) =>
  api.get(`/admin/cover-letters/${id}`);

export const deleteAdminCoverLetter = (id) =>
  api.delete(`/admin/cover-letters/${id}`);

export const getAdminJobs = (params) =>
  api.get('/admin/jobs', { params });

export const getAdminJob = (id) =>
  api.get(`/admin/jobs/${id}`);

export const deleteAdminJob = (id) =>
  api.delete(`/admin/jobs/${id}`);

export const getAdminTemplates = (params) =>
  api.get('/admin/templates', { params });

export const getAdminTemplate = (id) =>
  api.get(`/admin/templates/${id}`);

export const createAdminTemplate = (payload) =>
  api.post('/admin/templates', payload);

export const updateAdminTemplate = (id, payload) =>
  api.put(`/admin/templates/${id}`, payload);

export const deleteAdminTemplate = (id) =>
  api.delete(`/admin/templates/${id}`);
