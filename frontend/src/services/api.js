import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const booksAPI = {
  getAll: (params) => api.get('/books', { params }),
  getOne: (id) => api.get(`/books/${id}`),
  getGenres: () => api.get('/books/genres'),
  create: (data) => api.post('/books', data),
  update: (id, data) => api.put(`/books/${id}`, data),
  delete: (id) => api.delete(`/books/${id}`),
};

export const transactionsAPI = {
  borrow: (bookId) => api.post('/transactions/borrow', { bookId }),
  return: (transactionId) => api.post('/transactions/return', { transactionId }),
  getMy: () => api.get('/transactions/my'),
  getActive: () => api.get('/transactions/active'),
  getOverdue: () => api.get('/transactions/overdue'),
};

export const recommendationsAPI = {
  getMine: () => api.get('/recommendations'),
  getPage: () => api.get('/recommendations/page'),
  refresh: () => api.post('/recommendations/refresh'),
  getTrending: () => api.get('/recommendations/trending'),
  getLatePrediction: () => api.get('/recommendations/late-prediction'),
};

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics'),
  getMine: () => api.get('/analytics/me'),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
};

export default api;
