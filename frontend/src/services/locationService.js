import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API base URL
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

export const locationService = {
  // Update user location
  async updateLocation(latitude, longitude, address, accuracy) {
    try {
      const response = await apiClient.post('/location/update', {
        latitude,
        longitude,
        address,
        accuracy,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get current location from server
  async getCurrentLocation() {
    try {
      const response = await apiClient.get('/location/current');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Start live tracking session
  async startTracking(duration = 3600) {
    try {
      const response = await apiClient.post('/location/track/start', {
        duration,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Stop live tracking session
  async stopTracking(sessionId) {
    try {
      const response = await apiClient.post('/location/track/stop', {
        sessionId,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get tracking session info (for contacts)
  async getTrackingSession(sessionId) {
    try {
      const response = await apiClient.get(`/location/track/${sessionId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get location history
  async getLocationHistory(limit = 50, page = 1, startDate = null, endDate = null) {
    try {
      const params = {
        limit,
        page,
      };
      
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await apiClient.get('/location/history', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};