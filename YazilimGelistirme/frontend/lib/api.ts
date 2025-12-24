import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

// Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Attaching token to request:', config.url, token.substring(0, 10) + '...'); // Debug log
    } else {
      console.warn('No token found for request:', config.url);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
};

// Tasks API
export const tasksAPI = {
  getAll: () => api.get('/tasks'),

  create: (data: {
    title: string;
    description?: string;
    category: string;
    status?: string;
    dueDate?: string;
    dueTime?: string;
  }) => api.post('/tasks', data),

  update: (id: number, data: {
    title?: string;
    description?: string;
    category?: string;
    status?: string;
    dueDate?: string;
    dueTime?: string;
  }) => api.put(`/tasks/${id}`, data),

  delete: (id: number) => api.delete(`/tasks/${id}`),

  getStats: () => api.get('/tasks/stats'),
};

// Attachments API
export const attachmentsAPI = {
  upload: (data: FormData) =>
    api.post('/attachments/upload', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getList: (taskId: number) => api.get(`/attachments/task/${taskId}`),

  delete: (id: number) => api.delete(`/attachments/${id}`),

  download: (id: number, filename: string) =>
    api.get(`/attachments/${id}`, { responseType: 'blob' }).then((response) => {
      // Helper to trigger download in browser
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }),
};

// Admin API
export const adminAPI = {
  getAllTasks: () => api.get('/admin/tasks'),

  deleteTask: (id: number) => api.delete(`/admin/tasks/${id}`),

  assignTask: (taskId: number, userId: number) =>
    api.put(`/admin/tasks/${taskId}/assign`, { userId }),

  getUsers: () => api.get('/admin/users'),
};

export default api;
