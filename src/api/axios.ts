import axios from 'axios';

const BASE_URL = 'https://backend-server-1-ntz4.onrender.com//auth';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach ID token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('idToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          localStorage.clear();
          window.location.href = '/';
          return Promise.reject(error);
        }

        // Correct call to Flask backend refresh route
        const response = await axios.post(`${BASE_URL}/refresh`, {
          refreshToken: refreshToken,   // <---- FIXED here
        });

        // Extract new tokens from response
        const { idToken, refreshToken: newRefreshToken } = response.data;

        // Save new tokens
        localStorage.setItem('idToken', idToken);
        if (newRefreshToken) {
          localStorage.setItem('refreshToken', newRefreshToken);
        }

        // retry original request with updated token
        originalRequest.headers.Authorization = `Bearer ${idToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.clear();
        window.location.href = '/';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
