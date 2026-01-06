import axios from 'axios';
import reportsAPI from './reports';
import notificationsAPI from './notifications';
import purchasesAPI from './purchases';

// Create axios instance with base URL
const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Add a request interceptor to include auth token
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

// Add a response interceptor to suppress expected 401 errors during login attempts
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Suppress console errors for 401 on login endpoints (expected during role detection)
    const isLoginEndpoint = error.config?.url?.includes('/auth/login/');
    const is401Error = error.response?.status === 401;
    
    if (isLoginEndpoint && is401Error) {
      // Silently reject without logging to console
      return Promise.reject(error);
    }
    
    // For other errors, allow normal error handling
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  adminLogin: (credentials) => api.post('/auth/login/admin', credentials),
  managerLogin: (credentials) => api.post('/auth/login/manager', credentials),
  studentLogin: (credentials) => api.post('/auth/login/student', credentials),
  registerStudent: (studentData) => api.post('/auth/register/student', studentData),
  createManager: (managerData) => api.post('/auth/register/manager', managerData),
  updateUser: (userId, userData) => api.put(`/auth/users/${userId}`, userData),
  getAllUsers: (params) => api.get('/auth/users', { params }), // Now supports pagination params
  getUserById: (userId) => api.get(`/auth/users/${userId}`),
  deleteUser: (userId) => api.delete(`/auth/users/${userId}`)
};

// Inventory API
export const inventoryAPI = {
  getAllEquipments: (params) => api.get('/inventory/equipments', { params }), // Now supports pagination
  getUsedEquipments: (params) => api.get('/inventory/used', { params }), // Now supports pagination
  getEquipmentById: (id) => api.get(`/inventory/equipments/${id}`),
  createEquipment: (equipmentData) => api.post('/inventory/equipments', equipmentData),
  updateEquipment: (id, equipmentData) => api.put(`/inventory/equipments/${id}`, equipmentData),
  deleteEquipment: (id) => api.delete(`/inventory/equipments/${id}`),
  updateQuantity: (id, quantityData) => api.patch(`/inventory/equipments/${id}/quantity`, quantityData),
  markAsDamaged: (id, damageData) => api.post(`/inventory/equipments/${id}/damage`, damageData),
  requestMoveToUsed: (id, requestData) => api.post(`/inventory/equipments/${id}/request-move`, requestData),
  bulkUploadEquipments: (formData) => api.post('/inventory/equipments/bulk-upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  procurementBulkUpload: (formData) => api.post('/inventory/equipments/procurement-bulk-upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
};

// Issued Equipment API
export const issuedAPI = {
  getAllIssued: (params) => api.get('/issued', { params }), // Now supports pagination
  getIssuedById: (id) => api.get(`/issued/${id}`),
  issueEquipment: (issueData) => api.post('/issued', issueData),
  returnEquipment: (id, returnData) => api.put(`/issued/${id}`, returnData),
  deleteIssued: (id) => api.delete(`/issued/${id}`),
  getOverdue: () => api.get('/issued/status/overdue')
};

// Requests API
export const requestsAPI = {
  getAllRequests: () => api.get('/requests/equipment'),
  getRequestById: (id) => api.get(`/requests/equipment/${id}`),
  createRequest: (requestData) => api.post('/requests/equipment', requestData),
  checkInventoryAvailability: (id) => api.get(`/requests/equipment/${id}/check-inventory`),
  approveRequest: (id, approvedBy) => api.post(`/requests/equipment/${id}/approve`, { approvedBy }),
  denyRequest: (id, deniedBy, reason) => api.post(`/requests/equipment/${id}/deny`, { deniedBy, reason }),
  updateRequestStatus: (type, id, statusData) => api.patch(`/requests/${type}/${id}/status`, statusData),
  deleteRequest: (type, id) => api.delete(`/requests/${type}/${id}`),
  // Used inventory requests
  getAllUsedInventoryRequests: () => api.get('/requests/used-inventory'),
  createUsedInventoryRequest: (requestData) => api.post('/requests/used-inventory', requestData),
  // Used inventory request approval/rejection
  approveUsedInventoryRequest: (requestId) => api.post(`/inventory/requests/${requestId}/approve`),
  rejectUsedInventoryRequest: (requestId) => api.post(`/inventory/requests/${requestId}/reject`)
};

// Logs API
export const logsAPI = {
  getAllLogs: (params) => api.get('/logs', { params }), // Now supports pagination
  getFilteredLogs: (params) => api.get('/logs/filter', { params }), // Now supports pagination
  createLog: (logData) => api.post('/logs', logData)
};

// Damaged Equipment API
export const damagedAPI = {
  getAllDamaged: () => api.get('/damaged'),
  getDamagedById: (id) => api.get(`/damaged/${id}`),
  createDamaged: (damagedData) => api.post('/damaged', damagedData),
  updateDamaged: (id, damagedData) => api.put(`/damaged/${id}`, damagedData),
  deleteDamaged: (id) => api.delete(`/damaged/${id}`)
};

// Students API
export const studentsAPI = {
  getAllStudents: (params) => api.get('/students', { params }), // Now supports pagination params
  getStudentById: (regNumber) => api.get(`/students/${regNumber}`),
  addStudent: (studentData) => api.post('/students', studentData),
  updateStudent: (regNumber, studentData) => api.put(`/students/${regNumber}`, studentData),
  deleteStudent: (regNumber) => api.delete(`/students/${regNumber}`)
};

// Feedback API
export const feedbackAPI = {
  // Sport Selection Feedback
  getAllFeedback: () => api.get('/feedback/selection'),
  getFeedbackById: (id) => api.get(`/feedback/selection/${id}`),
  createFeedback: (feedbackData) => api.post('/feedback/selection', feedbackData),
  updateFeedback: (id, feedbackData) => api.put(`/feedback/selection/${id}`, feedbackData),
  deleteFeedback: (id) => api.delete(`/feedback/selection/${id}`),
  
  // Facility Feedback
  getAllFacilityFeedback: () => api.get('/feedback/facility'),
  getFacilityFeedbackById: (id) => api.get(`/feedback/facility/${id}`),
  createFacilityFeedback: (feedbackData) => api.post('/feedback/facility', feedbackData),
  updateFacilityFeedback: (id, feedbackData) => api.put(`/feedback/facility/${id}`, feedbackData),
  deleteFacilityFeedback: (id) => api.delete(`/feedback/facility/${id}`)
};

export default api;

// Reports API
export { reportsAPI };

// Notifications API
export { notificationsAPI };

// Purchases API
export { purchasesAPI };
