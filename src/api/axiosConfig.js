import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const backendMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Error inesperado consumiendo la API';

    return Promise.reject({
      ...error,
      message: backendMessage,
      status: error.response?.status,
      data: error.response?.data
    });
  }
);

export default api;