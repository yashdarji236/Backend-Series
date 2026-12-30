import axios from 'axios';
import { store } from '../../../app.store';
import { setToken } from '../auth.slice';

const getBaseURL = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return 'http://localhost:3000';
  }
  return 'https://perplexity-72qa.onrender.com';
};

const api = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true,
})

// Add token to all auth requests
api.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const register = async ({ username, email, password }) => {
  try {
    const res = await api.post('/api/auth/register', { username, email, password });
    // Store token if returned
    if (res.data?.token) {
      store.dispatch(setToken(res.data.token));
    }
    return { success: true, data: res.data };
  } catch (err) {
    console.error('Registration error:', err.response?.data);

    // Handle validation errors (422 - from Day-32 validator)
    if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
      const errorMsg = err.response.data.errors.map(e => e.message).join(' | ');
      console.error('Validation errors:', err.response.data.errors);
      return { success: false, message: errorMsg };
    }

    // Handle validation errors (400 - from Day-30 validator)
    if (err.response?.status === 400 && err.response?.data?.error) {
      const errorMsg = Array.isArray(err.response.data.error)
        ? err.response.data.error.map(e => e.msg).join(' | ')
        : 'Validation error';
      return { success: false, message: errorMsg };
    }

    // Handle specific error types
    const errorMessage = err.response?.data?.message || 'Registration failed';
    if (errorMessage.includes('invalid_grant')) {
      return { success: false, message: `❌ invalid_grant: ${errorMessage}` };
    }

    return { success: false, message: errorMessage };
  }
}

export const login = async ({ email, password }) => {
  try {

    const res = await api.post('/api/auth/login', { email, password });
    // Store token from login response
    if (res.data?.token) {
      store.dispatch(setToken(res.data.token));
    }
    return { success: true, data: res.data };
  } catch (err) {
    console.error('Login error:', err.response?.data);

    // Handle validation errors (422 - from Day-32 validator)
    if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
      const errorMsg = err.response.data.errors.map(e => e.message).join(' | ');
      return { success: false, message: errorMsg };
    }

    // Handle validation errors (400 - from Day-30 validator)
    if (err.response?.status === 400 && err.response?.data?.error) {
      const errorMsg = Array.isArray(err.response.data.error)
        ? err.response.data.error.map(e => e.msg).join(' | ')
        : 'Validation error';
      return { success: false, message: errorMsg };
    }

    const errorMsg = err.response?.data?.message || 'Invalid email or password';

    // Handle specific error types
    if (errorMsg.includes('invalid_grant')) {
      return { success: false, message: `❌ invalid_grant: ${errorMsg}` };
    }

    return { success: false, message: errorMsg };
  }
}


export const Getme = async (signal) => {
  try {
    const res = await api.get('/api/auth/get-me', { signal, timeout: 30000 });
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, status: err.response?.status, message: err.response?.data?.message || 'Failed to fetch user' };
  }
}
export const Logout = async () => {
  try {
    const res = await api.delete('/api/auth/logout');
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, message: err.response?.data?.message || 'Failed to logout' };
  }
}