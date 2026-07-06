import axios from 'axios';
import logger from '../utils/logger';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  logger.info(`→ ${config.method.toUpperCase()} ${config.url}`, config.data || '');
  return config;
});

api.interceptors.response.use(
  (response) => {
    logger.info(`← ${response.status} ${response.config.url}`, response.data);
    return response;
  },
  (error) => {
    logger.error(`✕ ${error.response?.status || 'NETWORK'} ${error.config?.url}`, {
      data: error.response?.data,
      message: error.message,
    });
    return Promise.reject(error);
  }
);

export default api;