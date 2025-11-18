import { Env } from '@env';
import axios from 'axios';

import { signOut } from '@/lib';
import { getToken, removeToken } from '@/lib/auth/utils';
export const client = axios.create({
  baseURL: Env.API_URL,
});

// Request interceptor to add authorization header
client.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token?.access) {
      config.headers.Authorization = `Bearer ${token.access}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration
client.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle 401 unauthorized errors (token expired)
    console.log('error', error);
    if (error.response?.status === 401) {
      // Remove expired token
      removeToken();
      signOut();
      // You might want to redirect to login screen here
      // or dispatch a signOut action
    }
    return Promise.reject(error);
  }
);
