
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL
});

// Interceptor to attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Auth API Calls
export const loginUser = (credentials) => API.post('/auth/login', credentials);
export const registerUser = (userData) => API.post('/auth/register', userData);
export const getMe = () => API.get('/auth/me');
export const updateUserProfile = (userData) => API.put('/auth/profile', userData);
export const changePassword = (passwordData) => API.put('/auth/change-password', passwordData);

// Events API Calls
export const getEvents = (search = '', category = '') => {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (category && category !== 'All') params.append('category', category);
  return API.get(`/events?${params.toString()}`);
};

export const getUpcomingEvents = (search = '', category = '') => {
  const params = new URLSearchParams();
  params.append('upcoming', 'true');
  if (search) params.append('search', search);
  if (category && category !== 'All') params.append('category', category);
  return API.get(`/events?${params.toString()}`);
};

export const getEventDetails = (id) => API.get(`/events/${id}`);
export const createEvent = (eventData) => API.post('/events', eventData);
export const updateEvent = (id, eventData) => API.put(`/events/${id}`, eventData);
export const cancelEvent = (id) => API.put(`/events/${id}/cancel`);
export const deleteEvent = (id) => API.delete(`/events/${id}`);

// Registrations API Calls
export const registerForEvent = (eventId, registrationData = {}) => API.post(`/registrations/${eventId}`, registrationData);
export const getMyRegistrations = () => API.get('/registrations/my');
export const cancelRegistration = (eventId) => API.delete(`/registrations/${eventId}`);

// Admin API Calls
export const getAdminDashboard = () => API.get('/admin/dashboard');
export const getEventParticipants = (eventId) => API.get(`/admin/events/${eventId}/participants`);

// Feedback API Calls
export const submitFeedback = (feedbackData) => API.post('/feedback', feedbackData);
export const getMyFeedback = () => API.get('/feedback/my');
export const getAdminFeedback = (eventId = '', rating = '') => {
  const params = new URLSearchParams();
  if (eventId) params.append('eventId', eventId);
  if (rating && rating !== 'All') params.append('rating', rating);
  return API.get(`/feedback?${params.toString()}`);
};

export default API;
