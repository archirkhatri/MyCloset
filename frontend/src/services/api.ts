import axios from 'axios';
import { supabase } from './supabase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach Supabase session token to every request
apiClient.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// Response interceptor: only redirect to login if the session is truly gone
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Check if Supabase still has a valid session before signing out
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        // Genuinely logged out — redirect to login
        window.location.href = '/login';
      }
      // If session exists but backend returned 401, it's a JWT secret
      // misconfiguration — don't boot the user out, just reject the request
    }
    return Promise.reject(error);
  }
);

export default apiClient;
