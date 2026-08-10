import { API_BASE } from '../config';
import { storage } from './storage';

export const apiRequest = async (endpoint, options = {}) => {
  const token = await storage.getItem('token');
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };

  const config = {
    ...options,
    headers: { ...defaultHeaders, ...options.headers },
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config);
    
    // Handle 401 - Unauthorized
    if (response.status === 401) {
      // Clear invalid token
      await storage.removeItem('token');
      await storage.removeItem('user');
      throw new Error('SESSION_EXPIRED');
    }
    
    return response;
  } catch (error) {
    if (error.message === 'SESSION_EXPIRED') {
      throw error;
    }
    // Network error
    if (error.message === 'Failed to fetch' || error.message === 'Network request failed') {
      throw new Error('NETWORK_ERROR');
    }
    throw error;
  }
};

export const get = async (endpoint) => {
  const response = await apiRequest(endpoint);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }
  return response.json();
};

export const post = async (endpoint, data) => {
  const response = await apiRequest(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }
  return response.json();
};

export const put = async (endpoint, data) => {
  const response = await apiRequest(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }
  return response.json();
};

export const del = async (endpoint) => {
  const response = await apiRequest(endpoint, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }
  return response.json();
};