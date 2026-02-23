import api from './axios';

// POST /api/v1/auth/login
export const login = (credentials) => api.post('/auth/login', credentials);

// POST /api/v1/auth/logout
export const logout = () => api.post('/auth/logout');
