import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  }),
  getCurrentUser: () => api.get('/api/auth/me'),
};

// Complaint APIs
export const complaintAPI = {
  create: (formData) => api.post('/api/complaints/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getAll: (params) => api.get('/api/complaints/', { params }),
  getById: (id) => api.get(`/api/complaints/${id}`),
  update: (id, data) => api.patch(`/api/complaints/${id}`, data),
  uploadPhotos: (id, formData) => api.post(`/api/complaints/${id}/photos`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getHistory: (id) => api.get(`/api/complaints/${id}/history`),
};

// Admin APIs
export const adminAPI = {
  getDashboard: () => api.get('/api/admin/dashboard'),
  getAllComplaints: (params) => api.get('/api/admin/complaints', { params }),
  verifyComplaint: (id, approve) => api.patch(`/api/admin/complaints/${id}/verify`, null, {
    params: { approve },
  }),
  assignComplaint: (id, workerId, departmentId) => api.patch(
    `/api/admin/complaints/${id}/assign`,
    null,
    { params: { worker_id: workerId, department_id: departmentId } }
  ),
  getUsers: (params) => api.get('/api/admin/users', { params }),
  toggleUserStatus: (id, isActive) => api.patch(`/api/admin/users/${id}/status`, null, {
    params: { is_active: isActive },
  }),
  getDepartments: () => api.get('/api/admin/departments'),
  createDepartment: (data) => api.post('/api/admin/departments', data),
  getAnalytics: (params) => api.get('/api/admin/reports/analytics', { params }),
};

// Worker APIs
export const workerAPI = {
  getDashboard: () => api.get('/api/worker/dashboard'),
  getAssignedComplaints: (params) => api.get('/api/worker/complaints/assigned', { params }),
  getComplaintDetail: (id) => api.get(`/api/worker/complaints/${id}`),
  acceptComplaint: (id) => api.patch(`/api/worker/complaints/${id}/accept`),
  updateStatus: (id, formData) => api.patch(
    `/api/worker/complaints/${id}/update-status`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  ),
  completeComplaint: (id, formData) => api.post(
    `/api/worker/complaints/${id}/complete`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  ),
  getLocation: (id) => api.get(`/api/worker/complaints/${id}/location`),
};

// Notification APIs
export const notificationAPI = {
  getAll: (params) => api.get('/api/notifications/', { params }),
  getUnreadCount: () => api.get('/api/notifications/unread/count'),
  markAsRead: (id) => api.patch(`/api/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/api/notifications/read-all'),
  delete: (id) => api.delete(`/api/notifications/${id}`),
};

export default api;
