import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url, response.data);
    if (response.data && response.data.success === true && response.data.data !== undefined) {
      response.data = response.data.data;
    }
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.status, error.response?.data || error.message);
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username, password) =>
    api.post('/auth/admin/login', { username, password }),
};

export const familyAPI = {
  getAll: () => api.get('/admin/families'),

  getById: (id) => api.get(`/admin/families/${id}`),

  create: (data) => api.post('/admin/families', data),

  update: (id, data) => api.put(`/admin/families/${id}`, data),

  delete: (id) => api.delete(`/admin/families/${id}`),

  getFamilyAttendance: (familyId, date) => {
    const params = { familyId, date };
    return api.get('/admin/attendance/family', { params });
  },

  getMemberStats: (familyId) => api.get(`/admin/analytics/members/${familyId}`),
};

export const childAPI = {
  getAll: () => api.get('/admin/children'),

  approve: (id) => api.put(`/admin/children/${id}/approve`),
};

export const analyticsAPI = {
  getDailyAttendance: (familyId, range = 'week', date) => {
    const params = { range };
    if (familyId) params.familyId = familyId;
    if (date) params.date = date;
    return api.get('/admin/analytics/daily', { params });
  },

  getMetricsOverview: () => api.get('/admin/metrics/overview'),
};

export default api;
