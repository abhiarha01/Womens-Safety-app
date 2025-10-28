import React, { createContext, useContext, useReducer, useEffect } from 'react';
import * as Location from 'expo-location';
import { locationService } from '../services/locationService';

// Initial state
const initialState = {
  location: null,
  isTracking: false,
  trackingSession: null,
  locationHistory: [],
  permissionGranted: false,
  error: null,
  isLoading: false,
};

// Action types
const LOCATION_ACTIONS = {
  SET_LOCATION: 'SET_LOCATION',
  SET_PERMISSION: 'SET_PERMISSION',
  START_TRACKING: 'START_TRACKING',
  STOP_TRACKING: 'STOP_TRACKING',
  SET_TRACKING_SESSION: 'SET_TRACKING_SESSION',
  ADD_TO_HISTORY: 'ADD_TO_HISTORY',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Reducer function
const locationReducer = (state, action) => {
  switch (action.type) {
    case LOCATION_ACTIONS.SET_LOCATION:
      return {
        ...state,
        location: action.payload,
        error: null,
      };
    case LOCATION_ACTIONS.SET_PERMISSION:
      return {
        ...state,
        permissionGranted: action.payload,
      };
    case LOCATION_ACTIONS.START_TRACKING:
      return {
        ...state,
        isTracking: true,
        error: null,
      };
    case LOCATION_ACTIONS.STOP_TRACKING:
      return {
        ...state,
        isTracking: false,
        trackingSession: null,
      };
    case LOCATION_ACTIONS.SET_TRACKING_SESSION:
      return {
        ...state,
        trackingSession: action.payload,
      };
    case LOCATION_ACTIONS.ADD_TO_HISTORY:
      return {
        ...state,
        locationHistory: [action.payload, ...state.locationHistory.slice(0, 49)], // Keep last 50 locations
      };
    case LOCATION_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
    case LOCATION_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    case LOCATION_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
};

// Create context
const LocationContext = createContext(null);

// Location provider component
export const LocationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(locationReducer, initialState);
  let locationWatcher = null;

  // Check and request location permissions
  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const permissionGranted = status === 'granted';
      
      dispatch({
        type: LOCATION_ACTIONS.SET_PERMISSION,
        payload: permissionGranted
      });

      if (!permissionGranted) {
        throw new Error('Location permission not granted');
      }

      // Also request background permissions for tracking
      const backgroundPermission = await Location.requestBackgroundPermissionsAsync();
      
      return permissionGranted;
    } catch (error) {
      dispatch({
        type: LOCATION_ACTIONS.SET_ERROR,
        payload: error.message
      });
      return false;
    }
  };

  // Get current location
  const getCurrentLocation = async () => {
    try {
      dispatch({ type: LOCATION_ACTIONS.SET_LOADING, payload: true });

      if (!state.permissionGranted) {
        const granted = await requestLocationPermission();
        if (!granted) {
          throw new Error('Location permission required');
        }
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 10000,
      });

      const locationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: new Date().toISOString(),
      };

      // Reverse geocode to get address
      try {
        const addressResponse = await Location.reverseGeocodeAsync({
          latitude: locationData.latitude,
          longitude: locationData.longitude,
        });

        if (addressResponse && addressResponse[0]) {
          const address = addressResponse[0];
          locationData.address = `${address.name || ''} ${address.street || ''}, ${address.city || ''}, ${address.region || ''} ${address.postalCode || ''}`.trim();
        }
      } catch (geocodeError) {
        console.warn('Geocoding failed:', geocodeError);
        locationData.address = 'Unknown location';
      }

      dispatch({
        type: LOCATION_ACTIONS.SET_LOCATION,
        payload: locationData
      });

      dispatch({ type: LOCATION_ACTIONS.SET_LOADING, payload: false });

      // Update location on server
      try {
        await locationService.updateLocation(
          locationData.latitude,
          locationData.longitude,
          locationData.address,
          locationData.accuracy
        );
      } catch (serverError) {
        console.warn('Failed to update location on server:', serverError);
      }

      return locationData;
    } catch (error) {
      dispatch({
        type: LOCATION_ACTIONS.SET_ERROR,
        payload: error.message
      });
      throw error;
    }
  };

  // Start live tracking
  const startTracking = async (duration = 3600) => {
    try {
      if (!state.permissionGranted) {
        const granted = await requestLocationPermission();
        if (!granted) {
          throw new Error('Location permission required for tracking');
        }
      }

      // Start tracking session on server
      const sessionResponse = await locationService.startTracking(duration);
      
      dispatch({
        type: LOCATION_ACTIONS.SET_TRACKING_SESSION,
        payload: sessionResponse
      });

      dispatch({ type: LOCATION_ACTIONS.START_TRACKING });

      // Start location watching
      locationWatcher = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 10000, // Update every 10 seconds
          distanceInterval: 10, // Update every 10 meters
        },
        (location) => {
          const locationData = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy,
            timestamp: new Date().toISOString(),
          };

          dispatch({
            type: LOCATION_ACTIONS.SET_LOCATION,
            payload: locationData
          });

          dispatch({
            type: LOCATION_ACTIONS.ADD_TO_HISTORY,
            payload: locationData
          });

          // Update location on server
          locationService.updateLocation(
            locationData.latitude,
            locationData.longitude,
            locationData.address || 'Live tracking',
            locationData.accuracy
          ).catch(error => {
            console.warn('Failed to update tracking location:', error);
          });
        }
      );

      return sessionResponse;
    } catch (error) {
      dispatch({
        type: LOCATION_ACTIONS.SET_ERROR,
        payload: error.message
      });
      throw error;
    }
  };

  // Stop live tracking
  const stopTracking = async () => {
    try {
      if (locationWatcher) {
        locationWatcher.remove();
        locationWatcher = null;
      }

      if (state.trackingSession?.sessionId) {
        await locationService.stopTracking(state.trackingSession.sessionId);
      }

      dispatch({ type: LOCATION_ACTIONS.STOP_TRACKING });
      
      return true;
    } catch (error) {
      dispatch({
        type: LOCATION_ACTIONS.SET_ERROR,
        payload: error.message
      });
      throw error;
    }
  };

  // Get location history
  const getLocationHistory = async (limit = 50, page = 1) => {
    try {
      const history = await locationService.getLocationHistory(limit, page);
      return history;
    } catch (error) {
      dispatch({
        type: LOCATION_ACTIONS.SET_ERROR,
        payload: error.message
      });
      throw error;
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: LOCATION_ACTIONS.CLEAR_ERROR });
  };

  // Initialize location permissions on mount
  useEffect(() => {
    const initializeLocation = async () => {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        dispatch({
          type: LOCATION_ACTIONS.SET_PERMISSION,
          payload: status === 'granted'
        });
      } catch (error) {
        console.error('Error checking location permissions:', error);
      }
    };

    initializeLocation();

    // Cleanup location watcher on unmount
    return () => {
      if (locationWatcher) {
        locationWatcher.remove();
      }
    };
  }, []);

  const contextValue = {
    ...state,
    requestLocationPermission,
    getCurrentLocation,
    startTracking,
    stopTracking,
    getLocationHistory,
    clearError,
  };

  return (
    <LocationContext.Provider value={contextValue}>
      {children}
    </LocationContext.Provider>
  );
};

// Hook to use location context
export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};