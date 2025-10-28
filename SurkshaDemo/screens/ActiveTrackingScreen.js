import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  Dimensions,
  Linking,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const ActiveTrackingScreen = ({ navigation, route }) => {
  const { contacts, duration } = route.params;
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isTracking, setIsTracking] = useState(true);
  const [endTime, setEndTime] = useState(null);
  
  const intervalRef = useRef(null);
  const locationWatchRef = useRef(null);
  const smsIntervalRef = useRef(null);

  useEffect(() => {
    initializeTracking();
    return () => {
      cleanup();
    };
  }, []);

  useEffect(() => {
    if (isTracking && endTime) {
      const now = new Date().getTime();
      const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
      setTimeRemaining(remaining);

      if (remaining > 0) {
        intervalRef.current = setInterval(() => {
          const newRemaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
          setTimeRemaining(newRemaining);
          
          if (newRemaining <= 0) {
            handleStopTracking();
          }
        }, 1000);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isTracking, endTime]);

  const initializeTracking = async () => {
    try {
      // Calculate end time based on duration
      const now = new Date();
      let endDateTime = new Date(now);
      
      switch (duration) {
        case '1hour':
          endDateTime.setHours(now.getHours() + 1);
          break;
        case '8hour':
          endDateTime.setHours(now.getHours() + 8);
          break;
        case 'always':
          // Set to a very long time (24 hours for practical purposes)
          endDateTime.setHours(now.getHours() + 24);
          break;
        default:
          endDateTime.setHours(now.getHours() + 1);
      }
      
      setEndTime(endDateTime.getTime());

      // Start location tracking
      await startLocationTracking();
      
      // Send initial SMS notifications
      await sendInitialSMS();
      
      // Set up periodic location updates via SMS (every 5 minutes)
      startPeriodicSMSUpdates();
      
    } catch (error) {
      console.error('Error initializing tracking:', error);
      Alert.alert('Error', 'Failed to start location tracking');
    }
  };

  const startLocationTracking = async () => {
    try {
      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location Permission Required', 'Please grant location permission to share your location.');
        return;
      }

      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: new Date().toISOString(),
      });

      // Start watching location changes
      locationWatchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 30000, // Update every 30 seconds
          distanceInterval: 10, // Update every 10 meters
        },
        (newLocation) => {
          setCurrentLocation({
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude,
            timestamp: new Date().toISOString(),
          });
        }
      );

    } catch (error) {
      console.error('Error starting location tracking:', error);
      Alert.alert('Error', 'Failed to start location tracking');
    }
  };

  const sendInitialSMS = async () => {
    try {
      if (!currentLocation) {
        // Wait a bit for location to be available
        setTimeout(() => sendInitialSMS(), 2000);
        return;
      }

      // Check if SMS is available first
      const isAvailable = await SMS.isAvailableAsync();
      if (!isAvailable) {
        console.log('SMS not available on this device');
        Alert.alert(
          '📱 Location Sharing Started', 
          `Location tracking is active! SMS is not available on this device, please manually share your location.`
        );
        return;
      }

      const locationUrl = `https://maps.google.com/?q=${currentLocation.latitude},${currentLocation.longitude}`;
      const message = `🛡️ I'M SAFE: I'm sharing my live location with you for safety. Current location: ${locationUrl} - Track me in the I'M SAFE app for real-time updates.`;
      
      const phoneNumbers = contacts.map(contact => contact.primaryPhone);

      // Send SMS automatically to all selected contacts
      for (const phoneNumber of phoneNumbers) {
        try {
          await SMS.sendSMSAsync([phoneNumber], message);
          console.log(`SMS sent successfully to ${phoneNumber}`);
        } catch (smsError) {
          console.error(`Failed to send SMS to ${phoneNumber}:`, smsError);
        }
      }
      
      // Show success message
      Alert.alert(
        '📱 Location Sharing Started', 
        `Location tracking started! Automatic SMS sent to ${contacts.length} contact(s).`
      );
      
    } catch (error) {
      console.error('Error in SMS process:', error);
      // Continue tracking even if SMS fails
      Alert.alert(
        '📱 Location Sharing Started', 
        'Location tracking is active! There was an issue sending SMS automatically, but tracking continues. You can manually share your location if needed.'
      );
    }
  };

  const startPeriodicSMSUpdates = () => {
    // Send location updates every 5 minutes (300000 ms)
    smsIntervalRef.current = setInterval(async () => {
      if (currentLocation && isTracking) {
        await sendLocationUpdate();
      }
    }, 300000); // 5 minutes
  };

  const sendLocationUpdate = async () => {
    try {
      const isAvailable = await SMS.isAvailableAsync();
      if (!isAvailable) {
        console.log('SMS not available for location updates');
        return;
      }

      const locationUrl = `https://maps.google.com/?q=${currentLocation.latitude},${currentLocation.longitude}`;
      const message = `🛡️ I'M SAFE - Location Update: ${locationUrl} - Updated at ${new Date().toLocaleTimeString()}`;
      
      const phoneNumbers = contacts.map(contact => contact.primaryPhone);
      
      // Send update SMS to all contacts
      for (const phoneNumber of phoneNumbers) {
        try {
          await SMS.sendSMSAsync([phoneNumber], message);
          console.log(`Location update SMS sent to ${phoneNumber}`);
        } catch (smsError) {
          console.error(`Failed to send update SMS to ${phoneNumber}:`, smsError);
        }
      }
      
    } catch (error) {
      console.error('Error sending location updates:', error);
    }
  };

  const handleStopTracking = async () => {
    try {
      // Send final SMS notification before stopping
      await sendFinalSMS();
      
      await cleanup();
      setIsTracking(false);
      
      // Clear tracking session from storage
      await AsyncStorage.removeItem('currentTrackingSession');
      
      Alert.alert(
        '✅ Tracking Stopped',
        'Location sharing has been stopped. Final notification sent to your contacts.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('home')
          }
        ]
      );
    } catch (error) {
      console.error('Error stopping tracking:', error);
    }
  };

  const sendFinalSMS = async () => {
    try {
      const isAvailable = await SMS.isAvailableAsync();
      if (!isAvailable) return;

      const message = `🛡️ I'M SAFE: Location sharing has ended. I have stopped sharing my live location. Thank you for keeping me safe!`;
      const phoneNumbers = contacts.map(contact => contact.primaryPhone);
      
      // Send final SMS to all contacts
      for (const phoneNumber of phoneNumbers) {
        try {
          await SMS.sendSMSAsync([phoneNumber], message);
          console.log(`Final SMS sent to ${phoneNumber}`);
        } catch (smsError) {
          console.error(`Failed to send final SMS to ${phoneNumber}:`, smsError);
        }
      }
      
    } catch (error) {
      console.error('Error sending final SMS:', error);
    }
  };

  const cleanup = async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (smsIntervalRef.current) {
      clearInterval(smsIntervalRef.current);
      smsIntervalRef.current = null;
    }
    
    if (locationWatchRef.current) {
      locationWatchRef.current.remove();
      locationWatchRef.current = null;
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (duration === 'always') {
      return 'Always';
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getEndTimeString = () => {
    if (duration === 'always') {
      return 'Always active';
    }
    if (endTime) {
      return new Date(endTime).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    }
    return '';
  };

  const handleManualShareLocation = async () => {
    if (!currentLocation) {
      Alert.alert('Location Unavailable', 'Current location is not available yet.');
      return;
    }

    const locationUrl = `https://maps.google.com/?q=${currentLocation.latitude},${currentLocation.longitude}`;
    const message = `🛡️ I'M SAFE - My current location: ${locationUrl}`;
    
    try {
      // This opens the SMS app with pre-filled message for manual sending
      const url = `sms:?body=${encodeURIComponent(message)}`;
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening SMS app for manual sharing:', error);
      Alert.alert('Error', 'Could not open SMS app for manual sharing.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.logo}>🛡️</Text>
          <Text style={styles.logoText}>Stree Raksha</Text>
        </View>
      </View>

      {/* Track Me Section */}
      <View style={styles.trackMeSection}>
        <Text style={styles.trackMeTitle}>Track me</Text>
        <Text style={styles.trackMeSubtitle}>Share live location with your friends</Text>
      </View>

      {/* Active Tracking Info */}
      <View style={styles.activeTrackingContainer}>
        <View style={styles.activeTrackingInfo}>
          <Text style={styles.activeTrackingTitle}>You are sharing your live location with</Text>
          <Text style={styles.activeTrackingTime}>Active until {getEndTimeString()}</Text>
        </View>

        {/* Shared Contacts */}
        <View style={styles.sharedContactsContainer}>
          {contacts.slice(0, 3).map((contact, index) => (
            <View key={contact.id} style={styles.sharedContact}>
              <View style={styles.contactAvatar}>
                <Text style={styles.contactInitial}>
                  {contact.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            </View>
          ))}
          {contacts.length > 3 && (
            <View style={styles.moreContactsIndicator}>
              <Text style={styles.moreContactsText}>+{contacts.length - 3}</Text>
            </View>
          )}
        </View>

        {/* Timer */}
        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{formatTime(timeRemaining)}</Text>
        </View>

        {/* Stop Button */}
        <TouchableOpacity style={styles.stopButton} onPress={handleStopTracking}>
          <Text style={styles.stopButtonText}>STOP</Text>
        </TouchableOpacity>
      </View>

      {/* Map Placeholder */}
      <View style={styles.mapContainer}>
        <View style={styles.mapBackground}>
          {/* Mock Map with Current Location */}
          <View style={styles.roadHorizontal1} />
          <View style={styles.roadHorizontal2} />
          <View style={styles.roadVertical1} />
          <View style={styles.roadVertical2} />
          
          {/* Current Location Marker */}
          <View style={styles.currentLocationContainer}>
            <View style={styles.currentLocationMarker}>
              <View style={styles.currentLocationDot} />
            </View>
            <View style={styles.accuracyCircle} />
          </View>
          
          {/* Street Labels */}
          <Text style={[styles.streetLabel, { top: '20%', left: '20%' }]}>4th Cross Rd</Text>
          <Text style={[styles.streetLabel, { top: '70%', left: '10%' }]}>1st Cross Rd</Text>
        </View>
        
        {/* Google Attribution */}
        <View style={styles.googleAttribution}>
          <Text style={styles.googleText}>Google</Text>
        </View>

        {/* Location Info */}
        {currentLocation && (
          <TouchableOpacity style={styles.locationInfo} onPress={handleManualShareLocation}>
            <Text style={styles.locationText}>
              📍 {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
            </Text>
            <Text style={styles.shareLocationText}>Tap to manually share current location</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>📍</Text>
          <Text style={[styles.navText, styles.navTextActive]}>Track Me</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('recording')}
        >
          <Text style={styles.navIcon}>📹</Text>
          <Text style={styles.navText}>Record</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.sosNavButton}>
          <Text style={styles.sosNavIcon}>🚨</Text>
          <Text style={styles.sosNavText}>SOS</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>📞</Text>
          <Text style={styles.navText}>Fake Call</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>🆘</Text>
          <Text style={styles.navText}>Help</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#8e24aa',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    fontSize: 24,
    marginRight: 8,
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  trackMeSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#8e24aa',
  },
  trackMeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  trackMeSubtitle: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
  },
  activeTrackingContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 20,
    alignItems: 'center',
  },
  activeTrackingInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  activeTrackingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  activeTrackingTime: {
    fontSize: 14,
    color: '#666',
  },
  sharedContactsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sharedContact: {
    marginRight: 8,
  },
  contactAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e91e63',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactInitial: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  moreContactsIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreContactsText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
  },
  timerContainer: {
    marginBottom: 20,
  },
  timerText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
  },
  stopButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 25,
  },
  stopButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#f0f0f0',
  },
  mapBackground: {
    flex: 1,
    backgroundColor: '#e8f5e8',
    position: 'relative',
  },
  roadHorizontal1: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  roadHorizontal2: {
    position: 'absolute',
    top: '70%',
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  roadVertical1: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '30%',
    width: 8,
    backgroundColor: '#ffffff',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#ddd',
  },
  roadVertical2: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: '30%',
    width: 8,
    backgroundColor: '#ffffff',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#ddd',
  },
  currentLocationContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -15 }, { translateY: -15 }],
  },
  currentLocationMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#4285f4',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  currentLocationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff',
  },
  accuracyCircle: {
    position: 'absolute',
    top: -10,
    left: -10,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(66, 133, 244, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(66, 133, 244, 0.5)',
  },
  streetLabel: {
    position: 'absolute',
    fontSize: 10,
    color: '#666',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 3,
  },
  googleAttribution: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  googleText: {
    fontSize: 10,
    color: '#666',
    fontWeight: 'bold',
  },
  locationInfo: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: 12,
    borderRadius: 8,
  },
  locationText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  shareLocationText: {
    color: '#ffffff',
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.8,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  navIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  navText: {
    fontSize: 10,
    color: '#666',
  },
  navTextActive: {
    color: '#e91e63',
    fontWeight: '600',
  },
  sosNavButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    backgroundColor: '#f44336',
    borderRadius: 20,
    marginHorizontal: 8,
  },
  sosNavIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  sosNavText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '600',
  },
});

export default ActiveTrackingScreen;