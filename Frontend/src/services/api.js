import axios from 'axios';
import { API_BASE } from '../../config';
import { storage } from '../utils/storage';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await storage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => Promise.reject(error));

export const fetchMessages = async () => {
  const response = await api.get('/messages');
  return response.data;
};

export const sendMessageAPI = async (text) => {
  const response = await api.post('/messages', { text });
  return response.data;
};

export default api;