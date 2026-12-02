import api from './api.js';

export const getConversations = () => api.get('/ai/career-assistant/conversations');
export const getConversation = (id) => api.get(`/ai/career-assistant/conversations/${id}`);
export const sendMessage = (data) => api.post('/ai/career-assistant', data);
export const deleteConversation = (id) => api.delete(`/ai/career-assistant/conversations/${id}`);
