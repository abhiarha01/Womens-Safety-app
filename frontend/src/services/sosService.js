import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API base URL
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api' 
  : 'https://your-backend-url.com/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // Longer timeout for file uploads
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

export const sosService = {
  // Trigger SOS alert
  async triggerSOS(latitude, longitude, address, message, mediaUri = null) {
    try {
      const formData = new FormData();
      
      formData.append('latitude', latitude.toString());
      formData.append('longitude', longitude.toString());
      formData.append('address', address || 'Unknown location');
      formData.append('message', message || 'Emergency! I need help!');
      
      // Add media file if provided
      if (mediaUri) {
        const filename = mediaUri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';
        
        formData.append('media', {
          uri: mediaUri,
          name: filename,
          type: type,
        });
      }

      const response = await apiClient.post('/sos/trigger', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get SOS alert history
  async getSOSHistory(limit = 20, offset = 0) {
    try {
      const response = await apiClient.get('/sos/history', {
        params: { limit, offset }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Resolve SOS alert
  async resolveSOSAlert(sosId) {
    try {
      const response = await apiClient.patch(`/sos/${sosId}/resolve`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};