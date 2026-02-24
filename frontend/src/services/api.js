import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'production'
    ? '/api'
    : `http://${window.location.hostname}:5000/api`;

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const articleService = {
    getAll: () => api.get('/articles/'),
    getById: (id) => api.get(`/articles/${id}`),
    getByCode: (code) => api.get(`/articles/${code}`),
    create: (data) => api.post('/articles/', data),
    update: (id, data) => api.put(`/articles/${id}`, data),
    delete: (id) => api.delete(`/articles/${id}`),
    bulkDelete: (ids) => api.post('/articles/bulk-delete', { ids }),
    importArticles: (data) => api.post('/articles/import', data),
    addMovement: (id, movementData) => api.post(`/articles/${id}/movement`, movementData),
};

export const dashboardService = {
    getStats: () => api.get('/dashboard/stats'),
};

export const aiService = {
    getRecommendations: () => api.get('/ai/recommendations'),
};

export default api;
