import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CameraView, Camera } from 'expo-camera';
import { Audio } from 'expo-av';
import * as MediaLibrary from 'expo-media-library';
import * as Location from 'expo-location';
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const RecordingScreen = ({ navigation }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [hasPermissions, setHasPermissions] = useState(false);
  const [recording, setRecording] = useState(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [startLocation, setStartLocation] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  
  const frontCameraRef = useRef(null);
  const backCameraRef = useRef(null);
  const intervalRef = useRef(null);
  const recordingRef = useRef(null);

  useEffect(() => {
    requestPermissions();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      // Clean up recording on component unmount
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(error => {
          console.log('Error cleaning up recording on unmount:', error);
        });
        recordingRef.current = null;
      }
    };
  }, []);

  const requestPermissions = async () => {
    try {
      // Request camera permissions
      const cameraPermission = await Camera.requestCameraPermissionsAsync();
      
      // Request audio permissions
      const audioPermission = await Audio.requestPermissionsAsync();
      
      // Request media library permissions (skip in Expo Go to avoid manifest issues)
      let mediaLibraryPermission = { status: 'granted' };
      if (Constants?.appOwnership !== 'expo') {
        mediaLibraryPermission = await MediaLibrary.requestPermissionsAsync();
      }
      
      // Request location permissions
      const locationPermission = await Location.requestForegroundPermissionsAsync();

      if (
        cameraPermission.status === 'granted' &&
        audioPermission.status === 'granted' &&
        mediaLibraryPermission.status === 'granted' &&
        locationPermission.status === 'granted'
      ) {
        setHasPermissions(true);
        // Set audio recording options
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
      } else {
        Alert.alert(
          'Permissions Required',
          'This app needs camera, microphone, media library, and location permissions to function properly.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
      Alert.alert('Error', 'Failed to request permissions');
    }
  };

  const takeDualPhotos = async () => {
    try {
      const photos = [];
      
      // Wait for camera to be ready
      if (!cameraReady) {
        console.log('Camera not ready yet');
        return photos;
      }
      
      // Take photo with back camera (if available)
      if (backCameraRef.current) {
        try {
          const backPhoto = await backCameraRef.current.takePictureAsync({
            quality: 0.8,
          });
          photos.push({ type: 'back', uri: backPhoto.uri });
        } catch (backError) {
          console.log('Back camera photo failed:', backError);
        }
      }

      // For now, let's not use the front camera in picture-in-picture mode
      // This is causing issues with the CameraView children warning
      
      return photos;
    } catch (error) {
      console.error('Error taking dual photos:', error);
      return [];
    }
  };

  const startRecording = async () => {
    if (!hasPermissions) {
      Alert.alert('Error', 'Permissions not granted');
      return;
    }

    try {
      // Clean up any existing recording first
      if (recording) {
        try {
          await recording.stopAndUnloadAsync();
        } catch (error) {
          console.log('Error cleaning up previous recording:', error);
        }
        setRecording(null);
        recordingRef.current = null;
      }

      // Get starting location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setStartLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: new Date().toISOString(),
      });
      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      // Start audio recording
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(newRecording);
      recordingRef.current = newRecording;

      // Take initial dual photos
      const initialPhotos = await takeDualPhotos();

      // Start recording state
      setIsRecording(true);
      setRecordingDuration(0);

      // Start duration counter
      intervalRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

      Alert.alert('📹 Recording Started', 'Recording has begun with automatic photo capture!');
      
      // Save initial photos with recording ID
      const recordingId = Date.now().toString();
      await savePhotos(initialPhotos, recordingId);

    } catch (error) {
      console.error('Error starting recording:', error);
      // Reset state on error
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setRecording(null);
      recordingRef.current = null;
      setIsRecording(false);
      setRecordingDuration(0);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const stopRecording = async () => {
    if (!recording) {
      console.log('No recording to stop');
      return;
    }

    try {
      // Stop duration counter
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      // Stop audio recording
      await recording.stopAndUnloadAsync();
      const audioUri = recording.getURI();

      // Take final dual photos
      const finalPhotos = await takeDualPhotos();

      // Get ending location
      const endLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // Create recording session data
      const sessionData = {
        id: Date.now().toString(),
        startTime: startLocation?.timestamp || new Date().toISOString(),
        endTime: new Date().toISOString(),
        duration: recordingDuration,
        audioUri: audioUri,
        startLocation: startLocation,
        endLocation: {
          latitude: endLocation.coords.latitude,
          longitude: endLocation.coords.longitude,
          timestamp: new Date().toISOString(),
        },
        photos: [], // Will be updated after saving photos
      };

      // Save final photos
      const savedPhotos = await savePhotos(finalPhotos, sessionData.id, 'final');
      sessionData.photos = savedPhotos;

      // Save recording session to AsyncStorage
      await saveRecordingSession(sessionData);

      // Reset state
      setRecording(null);
      recordingRef.current = null;
      setIsRecording(false);
      setRecordingDuration(0);
      setStartLocation(null);
      setCurrentLocation(null);

      Alert.alert(
        '✅ Recording Saved',
        `Recording session completed!\nDuration: ${Math.floor(recordingDuration / 60)}:${(recordingDuration % 60).toString().padStart(2, '0')}\nPhotos: ${savedPhotos.length}\nAudio: ${audioUri ? 'Recorded successfully' : 'No audio'}\nLocation: Start & End points saved`,
        [{ text: 'OK' }]
      );

    } catch (error) {
      console.error('Error stopping recording:', error);
      // Reset state even on error to prevent stuck state
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setRecording(null);
      recordingRef.current = null;
      setIsRecording(false);
      setRecordingDuration(0);
      setStartLocation(null);
      setCurrentLocation(null);
      Alert.alert('Error', 'Failed to stop recording properly, but recording state has been reset');
    }
  };

  const savePhotos = async (photos, sessionId, type = 'initial') => {
    const savedPhotos = [];
    
    for (const photo of photos) {
      try {
        // Create a unique filename
        const fileName = `recording_${sessionId}_${type}_${photo.type}_${Date.now()}.jpg`;
        const newPath = `${FileSystem.documentDirectory}${fileName}`;
        
        // Copy photo to app's document directory
        await FileSystem.copyAsync({
          from: photo.uri,
          to: newPath,
        });

        // Save to media library (optional - for user gallery). Skip in Expo Go.
        if (Constants?.appOwnership !== 'expo') {
          await MediaLibrary.saveToLibraryAsync(photo.uri);
        }

        savedPhotos.push({
          type: photo.type,
          uri: newPath,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        console.error('Error saving photo:', error);
      }
    }

    return savedPhotos;
  };

  const saveRecordingSession = async (sessionData) => {
    try {
      // Get existing recordings
      const existingRecordings = await AsyncStorage.getItem('recordingSessions');
      const recordings = existingRecordings ? JSON.parse(existingRecordings) : [];
      
      // Add new recording
      recordings.unshift(sessionData); // Add to beginning of array
      
      // Keep only last 50 recordings to prevent storage bloat
      if (recordings.length > 50) {
        recordings.splice(50);
      }
      
      // Save back to AsyncStorage
      await AsyncStorage.setItem('recordingSessions', JSON.stringify(recordings));
    } catch (error) {
      console.error('Error saving recording session:', error);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleViewHistory = () => {
    navigation.navigate('RecordingHistory');
  };

  if (!hasPermissions) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionIcon}>🔐</Text>
          <Text style={styles.permissionTitle}>Permissions Required</Text>
          <Text style={styles.permissionText}>
            This feature needs access to your camera, microphone, media library, and location to function properly.
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermissions}>
            <Text style={styles.permissionButtonText}>Grant Permissions</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Record</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Camera Preview Container */}
      <View style={styles.cameraContainer}>
        {/* Back Camera (Main View) */}
        <CameraView 
          ref={backCameraRef}
          style={styles.camera}
          facing='back'
          onCameraReady={() => setCameraReady(true)}
        />
        
        {/* Recording Indicator - Outside camera view */}
        {isRecording && (
          <View style={styles.recordingIndicatorOverlay}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>REC {formatDuration(recordingDuration)}</Text>
          </View>
        )}

        {/* Location Indicator - Outside camera view */}
        {currentLocation && (
          <View style={styles.locationIndicatorOverlay}>
            <Text style={styles.locationText}>
              📍 {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
            </Text>
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        {/* Recording Status */}
        <View style={styles.statusContainer}>
          <Text style={styles.statusTitle}>
            {isRecording ? 'Recording in Progress' : 'Ready to Record'}
          </Text>
          <Text style={styles.statusSubtitle}>
            {isRecording 
              ? `Duration: ${formatDuration(recordingDuration)} | Recording audio + photos + location`
              : `Camera ready: ${cameraReady ? 'Yes' : 'Loading...'} | Tap record to start audio recording with photos & GPS`
            }
          </Text>
        </View>

        {/* Record Button */}
        <TouchableOpacity 
          style={[styles.recordButton, isRecording && styles.recordButtonActive]}
          onPress={isRecording ? stopRecording : startRecording}
          disabled={!hasPermissions}
        >
          <View style={[styles.recordButtonInner, isRecording && styles.recordButtonInnerActive]}>
            {isRecording ? (
              <View style={styles.stopIcon} />
            ) : (
              <View style={styles.recordIcon} />
            )}
          </View>
        </TouchableOpacity>

        {/* History Button */}
        <TouchableOpacity style={styles.historyButton} onPress={handleViewHistory}>
          <Text style={styles.historyIcon}>📁</Text>
          <Text style={styles.historyText}>Tap to see history</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#8e24aa',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#ffffff',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    backgroundColor: '#8e24aa',
  },
  permissionIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 16,
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  permissionButton: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8e24aa',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  frontCameraContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  frontCamera: {
    flex: 1,
  },
  recordingIndicatorOverlay: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: 'rgba(244, 67, 54, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff',
    marginRight: 8,
  },
  recordingText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  locationIndicatorOverlay: {
    position: 'absolute',
    bottom: 200,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 10,
  },
  locationText: {
    color: '#ffffff',
    fontSize: 12,
    textAlign: 'center',
  },
  controlsContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 30,
    alignItems: 'center',
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  statusSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  recordButtonActive: {
    backgroundColor: '#f44336',
  },
  recordButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f44336',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordButtonInnerActive: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
  },
  recordIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ffffff',
  },
  stopIcon: {
    width: 20,
    height: 20,
    backgroundColor: '#f44336',
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  historyIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  historyText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
});

export default RecordingScreen;