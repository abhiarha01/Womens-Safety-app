import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API base URL - you can change this to your deployed backend URL
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api' 
  : 'https://your-backend-url.com/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      try {
        await AsyncStorage.multiRemove(['@auth_token', '@user_data']);
      } catch (storageError) {
        console.error('Error clearing storage:', storageError);
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  // Login user
  async login(email, password) {
    try {
      const response = await apiClient.post('/auth/login', {
        email,
        password,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Register new user
  async register(name, email, password, phone, emergencyContacts = []) {
    try {
      const response = await apiClient.post('/auth/register', {
        name,
        email,
        password,
        phone,
        emergencyContacts,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get user profile
  async getProfile() {
    try {
      const response = await apiClient.get('/auth/profile');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Verify token
  async verifyToken() {
    try {
      const response = await apiClient.get('/auth/verify');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update user profile
  async updateProfile(profileData) {
    try {
      const response = await apiClient.put('/user/profile', profileData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get emergency contacts
  async getEmergencyContacts() {
    try {
      const response = await apiClient.get('/user/emergency-contacts');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update emergency contacts
  async updateEmergencyContacts(emergencyContacts) {
    try {
      const response = await apiClient.post('/user/emergency-contacts', {
        emergencyContacts,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get user statistics
  async getUserStats() {
    try {
      const response = await apiClient.get('/user/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete user account
  async deleteAccount() {
    try {
      const response = await apiClient.delete('/user/account', {
        data: { confirmDelete: true }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};