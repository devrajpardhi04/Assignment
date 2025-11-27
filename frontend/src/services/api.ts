import axios from 'axios';
import type { AuthResponse, DashboardMetrics, Transaction, TransactionsResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
};

export const adminService = {
  getDashboardMetrics: async (filters?: {
    startDate?: string;
    endDate?: string;
    schoolId?: number;
    grade?: string;
    paymentMethod?: string;
  }): Promise<{ metrics: DashboardMetrics }> => {
    const response = await api.get('/admin/dashboard-metrics', { params: filters });
    return response.data;
  },

  getTransactions: async (filters?: {
    startDate?: string;
    endDate?: string;
    schoolId?: number;
    grade?: string;
    paymentMethod?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<TransactionsResponse> => {
    const response = await api.get('/admin/transactions', { params: filters });
    return response.data;
  },

  getTransactionDetail: async (id: number): Promise<{ transaction: Transaction }> => {
    const response = await api.get(`/admin/transactions/${id}`);
    return response.data;
  },
};

export const developerService = {
  getFailedTransactions: async (filters?: {
    startDate?: string;
    endDate?: string;
    paymentMethod?: string;
    page?: number;
    limit?: number;
  }): Promise<TransactionsResponse> => {
    const response = await api.get('/developer/failed-transactions', { params: filters });
    return response.data;
  },
};