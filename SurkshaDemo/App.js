import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform, Linking } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';

// Avoid importing react-native-maps on web to prevent bundling errors
let MapViewComp = View;
let MarkerComp = () => null;
if (Platform.OS !== 'web') {
  // Lazy-require so web bundler doesn't include native-only module
  const RNMaps = require('react-native-maps');
  MapViewComp = RNMaps.default;
  MarkerComp = RNMaps.Marker || (() => null);
}

// Import SOS components and services
import SOSCountdownScreen from './screens/SOSCountdownScreen';
import SOSCompletionScreen from './screens/SOSCompletionScreen';
import HistoryScreen from './screens/HistoryScreen';
import VoiceSettingsScreen from './screens/VoiceSettingsScreen';
import SOSService from './services/SOSService';
import AudioRecordingService from './services/AudioRecordingService';
import HistoryService from './services/HistoryService';
import VoiceRecognitionService from './services/VoiceRecognitionService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [pinCode, setPinCode] = useState(['', '', '', '']);
  const [currentScreen, setCurrentScreen] = useState('phone'); // phone, otp, pin, profile, home
  const [userData, setUserData] = useState({});
  const [isExistingUser, setIsExistingUser] = useState(false);
  const [trackingParams, setTrackingParams] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  // SOS related states
  const [sosActive, setSOSActive] = useState(false);
  const [sosStartTime, setSOSStartTime] = useState(null);
  
  // Voice recognition states
  const [voiceActivationEnabled, setVoiceActivationEnabled] = useState(false);

  // Location tracking and voice recognition
  useEffect(() => {
    ensureLocationReady();
    initializeVoiceRecognition();
  }, []);
  
  const ensureLocationReady = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission Needed',
          'Please enable location permission for Stree Raksha to show your current position.',
          [{ text: 'Open Settings', onPress: () => Linking.openSettings?.() }, { text: 'OK' }]
        );
        return;
      }
      const services = await Location.hasServicesEnabledAsync();
      if (!services) {
        Alert.alert(
          'Turn On Location Services',
          'Location services are disabled. Enable GPS to get your current location.'
        );
      }
      setLocationPermission(true);
      await getCurrentLocation();
      await startLocationTracking();
    } catch (e) {
      console.error('Error initializing location:', e);
    }
  };
  
  const initializeVoiceRecognition = async () => {
    try {
      const savedSetting = await AsyncStorage.getItem('voiceActivationEnabled');
      if (savedSetting !== null) {
        const enabled = JSON.parse(savedSetting);
        setVoiceActivationEnabled(enabled);
        if (enabled) {
          startVoiceRecognition();
        }
      }
    } catch (error) {
      console.error('Failed to initialize voice recognition:', error);
    }
  };
  
  const startVoiceRecognition = async () => {
    try {
      const success = await VoiceRecognitionService.startListening(() => {
        console.log('🎤 Voice trigger detected - initiating SOS!');
        handleSOSButtonPress();
      });
      
      if (success) {
        console.log('Voice recognition started successfully');
      }
    } catch (error) {
      console.error('Failed to start voice recognition:', error);
    }
  };

  const requestLocationPermission = async () => { /* replaced by ensureLocationReady */ };

  const getCurrentLocation = async () => {
    try {
      // Try last known first (fast)
      let pos = await Location.getLastKnownPositionAsync();
      if (!pos) {
        // If services off, this may throw — use Balanced to reduce failures
        pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      }
      if (pos) {
        setCurrentLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      } else {
        throw new Error('No position available');
      }
    } catch (error) {
      console.error('Error getting current location:', error);
      // Graceful fallback to Bengaluru if unavailable
      setCurrentLocation({
        latitude: 12.9716,
        longitude: 77.5946,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  const startLocationTracking = async () => {
    try {
      const services = await Location.hasServicesEnabledAsync();
      if (!services) return; // avoid throwing if GPS off
      await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 10000, // Update every 10 seconds
          distanceInterval: 10, // Update every 10 meters
        },
        (location) => {
          setCurrentLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });
        }
      );
    } catch (error) {
      console.error('Error starting location tracking:', error);
    }
  };
  
  // Mock database of existing users
  const existingUsers = {
    '8431204256': {
      name: 'Kiran',
      email: 'kiran@example.com',
      ageGroup: '26-35',
      location: 'Mumbai',
      pin: '1234'
    },
    '9876543210': {
      name: 'Demo User',
      email: 'demo@example.com',
      ageGroup: '18-25',
      location: 'Delhi',
      pin: '5678'
    }
  };

  const handlePhoneContinue = () => {
    if (phoneNumber.length !== 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number');
      return;
    }
    
    // Check if user exists
    const userExists = existingUsers[phoneNumber];
    setIsExistingUser(!!userExists);
    
    if (userExists) {
      setUserData({ ...userExists, phoneNumber: `+91${phoneNumber}` });
    } else {
      setUserData({ phoneNumber: `+91${phoneNumber}` });
    }
    
    // Generate mock OTP (in production, this would be sent via SMS)
    Alert.alert(
      '📱 OTP Sent!', 
      `A 6-digit OTP has been sent to +91${phoneNumber}\n\nDemo OTP: 123456`,
      [{ text: 'OK' }]
    );
    
    setCurrentScreen('otp');
  };

  const renderPhoneScreen = () => (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logoText}>🛡️ Stree Raksha</Text>
        <Text style={styles.languageText}>🇬🇧 English ▼</Text>
      </View>

      {/* Title */}
      <Text style={styles.title}>Sign Up/ Log in</Text>

      {/* Phone Input Section */}
      <Text style={styles.inputLabel}>Enter your mobile Number</Text>
      
      <View style={styles.phoneInputContainer}>
        <View style={styles.countryCodeContainer}>
          <Text>🇮🇳 ▼</Text>
        </View>
        
        <View style={styles.phoneNumberContainer}>
          <Text style={styles.countryCode}>+91</Text>
          <TextInput
            style={styles.phoneInput}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="numeric"
            maxLength={10}
            placeholder="Enter phone number"
          />
        </View>
      </View>

      {/* Continue Button */}
      <TouchableOpacity 
        style={styles.continueButton}
        onPress={handlePhoneContinue}
      >
        <Text style={styles.continueButtonText}>Continue</Text>
      </TouchableOpacity>

      {/* Terms and Privacy */}
      <View style={styles.termsContainer}>
        <Text style={styles.termsText}>
          By continuing, you agree that you have read and accepted our T&Cs and Privacy Policy
        </Text>
      </View>
    </View>
  );

  const handleOtpChange = (value, index) => {
    if (value.length > 1) return;
    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);
  };

  const handleOtpContinue = () => {
    const enteredOtp = otpCode.join('');
    if (enteredOtp.length !== 6) {
      Alert.alert('Error', 'Please enter the complete 6-digit OTP');
      return;
    }
    
    // Verify OTP (demo: accept 123456 or any 6 digits)
    if (enteredOtp === '123456' || enteredOtp.length === 6) {
      Alert.alert('✅ Verified!', 'OTP verified successfully');
      setCurrentScreen('pin');
    } else {
      Alert.alert('Error', 'Invalid OTP. Please try again.');
    }
  };

  const renderOtpScreen = () => (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setCurrentScreen('phone')}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.logoText}>🛡️ Stree Raksha</Text>
        <Text style={styles.languageText}>🇬🇧 English ▼</Text>
      </View>

      <Text style={styles.title}>Verify OTP</Text>
      <Text style={styles.inputLabel}>
        Enter the 6-digit code sent to {userData.phoneNumber}
      </Text>
      
      {/* OTP Input Boxes */}
      <View style={styles.otpContainer}>
        {otpCode.map((digit, index) => (
          <TextInput
            key={index}
            style={styles.otpInput}
            value={digit}
            onChangeText={(value) => handleOtpChange(value, index)}
            keyboardType="numeric"
            maxLength={1}
            textAlign="center"
          />
        ))}
      </View>
      
      <TouchableOpacity 
        style={styles.continueButton}
        onPress={handleOtpContinue}
      >
        <Text style={styles.continueButtonText}>Verify OTP</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => {
        Alert.alert('📱 OTP Resent!', 'A new OTP has been sent to your phone\n\nDemo OTP: 123456');
        setOtpCode(['', '', '', '', '', '']);
      }}>
        <Text style={styles.resendText}>Didn't receive OTP? Resend</Text>
      </TouchableOpacity>
    </View>
  );

  const handlePinChange = (value, index) => {
    if (value.length > 1) return;
    const newPin = [...pinCode];
    newPin[index] = value;
    setPinCode(newPin);
  };

  const handlePinContinue = () => {
    const enteredPin = pinCode.join('');
    if (enteredPin.length !== 4) {
      Alert.alert('Error', 'Please enter a complete 4-digit PIN');
      return;
    }
    
    if (isExistingUser) {
      // Verify PIN for existing user
      if (enteredPin === userData.pin) {
        Alert.alert('✅ Welcome Back!', `Hello ${userData.name}! Login successful.`);
        setCurrentScreen('home');
      } else {
        Alert.alert('Error', 'Incorrect PIN. Please try again.');
        setPinCode(['', '', '', '']);
      }
    } else {
      // Set new PIN for new user
      setUserData({ ...userData, pin: enteredPin });
      Alert.alert('✅ PIN Set!', 'Your PIN has been created successfully.');
      setCurrentScreen('profile');
    }
  };

  const renderPinScreen = () => (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setCurrentScreen('otp')}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.logoText}>🛡️ Stree Raksha</Text>
        <Text style={styles.languageText}>🇬🇧 English ▼</Text>
      </View>

      <Text style={styles.title}>
        {isExistingUser ? 'Enter PIN' : 'Create PIN'}
      </Text>
      <Text style={styles.inputLabel}>
        {isExistingUser 
          ? `Welcome back! Enter your 4-digit PIN` 
          : 'Create a 4-digit PIN for security'
        }
      </Text>
      
      {/* PIN Input Boxes */}
      <View style={styles.pinContainer}>
        {pinCode.map((digit, index) => (
          <TextInput
            key={index}
            style={styles.pinInput}
            value={digit ? '•' : ''} // Show dots for security
            onChangeText={(value) => handlePinChange(value, index)}
            keyboardType="numeric"
            maxLength={1}
            textAlign="center"
            secureTextEntry={false} // We handle masking manually
          />
        ))}
      </View>
      
      <TouchableOpacity 
        style={styles.continueButton}
        onPress={handlePinContinue}
      >
        <Text style={styles.continueButtonText}>
          {isExistingUser ? 'Login' : 'Create Account'}
        </Text>
      </TouchableOpacity>
      
      {isExistingUser && (
        <TouchableOpacity onPress={() => {
          Alert.alert('🔑 Forgot PIN?', 'In the full app, you can reset your PIN using your registered phone number.');
        }}>
          <Text style={styles.forgotText}>Forgot PIN?</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    ageGroup: '',
    location: ''
  });

  const handleProfileSave = () => {
    if (!profileData.name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    if (!profileData.email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    
    // Save complete user profile
    const completeUserData = {
      ...userData,
      ...profileData,
      createdAt: new Date().toISOString()
    };
    setUserData(completeUserData);
    
    Alert.alert(
      '✅ Account Created!',
      `Welcome to Stree Raksha, ${profileData.name}! Your account has been created successfully.`,
      [{ text: 'Continue', onPress: () => setCurrentScreen('home') }]
    );
  };

  const renderProfileScreen = () => (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <View style={[styles.header, { backgroundColor: '#8e24aa' }]}>
        <TouchableOpacity onPress={() => setCurrentScreen('pin')}>
          <Text style={[styles.backText, { color: 'white' }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.logoText, { color: 'white' }]}>Create Profile</Text>
        <View />
      </View>

      <View style={{ flex: 1, padding: 20 }}>
        <Text style={styles.title}>Complete Your Profile</Text>
        <Text style={styles.inputLabel}>Phone: {userData.phoneNumber}</Text>
        
        <View style={styles.profileInputContainer}>
          <Text style={styles.profileLabel}>Name *</Text>
          <TextInput
            style={styles.profileInput}
            value={profileData.name}
            onChangeText={(text) => setProfileData({...profileData, name: text})}
            placeholder="Enter your full name"
          />
        </View>
        
        <View style={styles.profileInputContainer}>
          <Text style={styles.profileLabel}>Email *</Text>
          <TextInput
            style={styles.profileInput}
            value={profileData.email}
            onChangeText={(text) => setProfileData({...profileData, email: text})}
            placeholder="Enter your email address"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        
        <View style={styles.profileInputContainer}>
          <Text style={styles.profileLabel}>Age Group (Optional)</Text>
          <TextInput
            style={styles.profileInput}
            value={profileData.ageGroup}
            onChangeText={(text) => setProfileData({...profileData, ageGroup: text})}
            placeholder="e.g., 18-25, 26-35"
          />
        </View>
        
        <View style={styles.profileInputContainer}>
          <Text style={styles.profileLabel}>Location (Optional)</Text>
          <TextInput
            style={styles.profileInput}
            value={profileData.location}
            onChangeText={(text) => setProfileData({...profileData, location: text})}
            placeholder="e.g., Mumbai, Delhi"
          />
        </View>
        
        <TouchableOpacity 
          style={[styles.continueButton, { backgroundColor: '#4caf50', marginTop: 30 }]}
          onPress={handleProfileSave}
        >
          <Text style={styles.continueButtonText}>Create Account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          onPress: () => {
            setCurrentScreen('phone');
            setPhoneNumber('');
            setOtpCode(['', '', '', '', '', '']);
            setPinCode(['', '', '', '']);
            setUserData({});
            setIsExistingUser(false);
            setProfileData({ name: '', email: '', ageGroup: '', location: '' });
            Alert.alert('👋 Goodbye!', 'You have been logged out successfully.');
          }
        }
      ]
    );
  };

  const renderHomeScreen = () => (
    <View style={styles.homeContainer}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.homeHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.homeLogo}>🛡️</Text>
          <Text style={styles.homeLogoText}>Stree Raksha</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.notificationButton}>
            <Text style={styles.notificationIcon}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowProfileMenu(true)}>
            <Text style={styles.menuIcon}>☰</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Track me section */}
      <View style={styles.trackMeSection}>
        <View style={styles.trackMeTitleContainer}>
          <View>
            <Text style={styles.trackMeTitle}>Track me</Text>
            <Text style={styles.trackMeSubtitle}>Share live location with your friends</Text>
          </View>
          {voiceActivationEnabled && (
            <View style={styles.voiceIndicator}>
              <Text style={styles.voiceIndicatorIcon}>🎤</Text>
              <Text style={styles.voiceIndicatorText}>Voice Active</Text>
            </View>
          )}
        </View>
      </View>

      {/* Map Container */}
      <View style={styles.mapContainer}>
        {currentLocation ? (
          <MapViewComp
            style={styles.map}
            region={currentLocation}
            showsUserLocation={true}
            showsMyLocationButton={true}
            followsUserLocation={true}
            mapType="standard"
          >
            <MarkerComp
              coordinate={{
                latitude: currentLocation.latitude,
                longitude: currentLocation.longitude,
              }}
              title="You are here"
              description="Your current location"
              pinColor="red"
            />
          </MapViewComp>
        ) : (
          <View style={styles.mapLoadingContainer}>
            <Text style={styles.mapLoadingText}>Loading map...</Text>
          </View>
        )}
        
        {/* Track Me Button */}
        <View style={styles.trackButtonContainer}>
          <TouchableOpacity 
            style={styles.trackMeButton}
            onPress={() => setCurrentScreen('trackMe')}
          >
            <Text style={styles.trackMeButtonText}>Track me</Text>
          </TouchableOpacity>
        </View>
        
        {/* Google attribution */}
        <View style={styles.googleAttribution}>
          <Text style={styles.googleText}>Google</Text>
        </View>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => setCurrentScreen('trackMe')}
        >
          <Text style={styles.navIcon}>📍</Text>
          <Text style={[styles.navText, styles.navTextActive]}>Track Me</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => setCurrentScreen('recording')}
        >
          <Text style={styles.navIcon}>📹</Text>
          <Text style={styles.navText}>Record</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.sosNavButton}
          onPress={handleSOSButtonPress}
        >
          <Text style={styles.sosNavIcon}>🚨</Text>
          <Text style={styles.sosNavText}>SOS</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => Alert.alert('📞 Fake Call', 'Fake call initiated!')}
        >
          <Text style={styles.navIcon}>📞</Text>
          <Text style={styles.navText}>Fake Call</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => Alert.alert('🆘 Help', 'Safety resources and emergency contacts')}
        >
          <Text style={styles.navIcon}>🆘</Text>
          <Text style={styles.navText}>Help</Text>
        </TouchableOpacity>
      </View>
      
      {/* Profile Menu Modal */}
      {showProfileMenu && (
        <View style={styles.modalOverlay}>
          <View style={styles.profileMenuModal}>
            <View style={styles.profileMenuHeader}>
              <View style={styles.profileMenuHeaderContent}>
                <Text style={styles.profileMenuLogo}>🛡️</Text>
                <Text style={styles.profileMenuTitle}>Stree Raksha</Text>
              </View>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowProfileMenu(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.profileMenuContent}>
              {/* User Info */}
              <View style={styles.userProfileSection}>
                <View style={styles.userAvatar}>
                  <View style={styles.avatarCircle}>
                    <View style={styles.avatarIcon} />
                  </View>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{userData.name || 'User'}</Text>
                  <Text style={styles.userPhone}>{userData.phoneNumber}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.editButton}
                  onPress={() => {
                    setShowProfileMenu(false);
                    setCurrentScreen('profileEdit');
                  }}
                >
                  <Text style={styles.editIcon}>✏️</Text>
                </TouchableOpacity>
              </View>
              
              {/* Menu Options */}
              <View style={styles.menuOptions}>
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => {
                    setShowProfileMenu(false);
                    setCurrentScreen('history');
                  }}
                >
                  <Text style={styles.menuOptionIcon}>📜</Text>
                  <Text style={styles.menuOptionText}>History</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => {
                    setShowProfileMenu(false);
                    setCurrentScreen('emergencyContacts');
                  }}
                >
                  <Text style={styles.menuOptionIcon}>🚨</Text>
                  <Text style={styles.menuOptionText}>Emergency Contacts</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => {
                    setShowProfileMenu(false);
                    setCurrentScreen('friends');
                  }}
                >
                  <Text style={styles.menuOptionIcon}>👥</Text>
                  <Text style={styles.menuOptionText}>Friends</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => Alert.alert('🚫 Block List', 'Manage blocked contacts and numbers')}
                >
                  <Text style={styles.menuOptionIcon}>🚫</Text>
                  <Text style={styles.menuOptionText}>Block List</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => Alert.alert('💬 Feedback', 'Share your feedback to help us improve')}
                >
                  <Text style={styles.menuOptionIcon}>💬</Text>
                  <Text style={styles.menuOptionText}>Feedback</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => Alert.alert('📄 Legal', 'Terms of service, privacy policy and legal information')}
                >
                  <Text style={styles.menuOptionIcon}>📄</Text>
                  <Text style={styles.menuOptionText}>Legal</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => Alert.alert('🆘 Help', 'Get help and support for using the app')}
                >
                  <Text style={styles.menuOptionIcon}>🆘</Text>
                  <Text style={styles.menuOptionText}>Help</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => Alert.alert('🌍 Language', 'Change app language and regional settings')}
                >
                  <Text style={styles.menuOptionIcon}>🌍</Text>
                  <Text style={styles.menuOptionText}>Language</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => {
                    setShowProfileMenu(false);
                    setCurrentScreen('voiceSettings');
                  }}
                >
                  <Text style={styles.menuOptionIcon}>🎤</Text>
                  <Text style={styles.menuOptionText}>Voice Settings</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => Alert.alert('⚙️ Settings', 'App settings and preferences')}
                >
                  <Text style={styles.menuOptionIcon}>⚙️</Text>
                  <Text style={styles.menuOptionText}>Settings</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => Alert.alert('📞 Helpline', 'Emergency helpline numbers and contacts')}
                >
                  <Text style={styles.menuOptionIcon}>📞</Text>
                  <Text style={styles.menuOptionText}>Helpline</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => Alert.alert('🔗 Share App', 'Share Stree Raksha app with friends and family')}
                >
                  <Text style={styles.menuOptionIcon}>🔗</Text>
                  <Text style={styles.menuOptionText}>Share App</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuOption}
                  onPress={() => {
                    setShowProfileMenu(false);
                    handleLogout();
                  }}
                >
                  <Text style={styles.menuOptionIcon}>🚪</Text>
                  <Text style={styles.menuOptionText}>Log Out</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );

  const renderFriendsScreen = () => {
    const FriendsScreen = require('./screens/FriendsScreen.js').default;
    const navigation = {
      goBack: () => setCurrentScreen('home')
    };
    return <FriendsScreen navigation={navigation} />;
  };

  const renderRecordingScreen = () => {
    const RecordingScreen = require('./screens/RecordingScreen.js').default;
    const navigation = {
      goBack: () => setCurrentScreen('home'),
      navigate: (screen) => {
        if (screen === 'RecordingHistory') {
          setCurrentScreen('recordingHistory');
        }
      }
    };
    return <RecordingScreen navigation={navigation} />;
  };

  const renderRecordingHistoryScreen = () => {
    const RecordingHistoryScreen = require('./screens/RecordingHistoryScreen.js').default;
    const navigation = {
      goBack: () => setCurrentScreen('recording')
    };
    return <RecordingHistoryScreen navigation={navigation} />;
  };

  const renderTrackMeScreen = () => {
    const TrackMeScreen = require('./screens/TrackMeScreen.js').default;
    const navigation = {
      goBack: () => setCurrentScreen('home'),
      navigate: (screen, params) => {
        if (screen === 'ActiveTracking') {
          setCurrentScreen('activeTracking');
          // Store params for the active tracking screen
          setTrackingParams(params);
        }
      }
    };
    return <TrackMeScreen navigation={navigation} />;
  };

  const renderActiveTrackingScreen = () => {
    const ActiveTrackingScreen = require('./screens/ActiveTrackingScreen.js').default;
    const navigation = {
      goBack: () => setCurrentScreen('trackMe'),
      navigate: (screen) => {
        if (screen === 'home') {
          setCurrentScreen('home');
        } else if (screen === 'recording') {
          setCurrentScreen('recording');
        }
      }
    };
    return <ActiveTrackingScreen navigation={navigation} route={{ params: trackingParams || {} }} />;
  };

  // SOS functionality
  const handleSOSButtonPress = () => {
    setCurrentScreen('sosCountdown');
  };

  const handleSOSTriggered = async () => {
    try {
      // Start audio recording
      const audioStarted = await AudioRecordingService.startRecording();
      console.log('Audio recording started:', audioStarted);
      
      // Get emergency contacts and send SMS
      const contacts = await SOSService.getEmergencyContacts();
      const result = await SOSService.sendSOSMessage(contacts, userData);
      
      if (result.success) {
        console.log('SOS message sent successfully:', result);
        setSOSActive(true);
        setSOSStartTime(new Date());
        setCurrentScreen('sosCompletion');
      } else {
        if (result.error === 'NO_CONTACTS') {
          Alert.alert(
            'No Emergency Contacts',
            'Please add at least one emergency contact to send SOS alerts.',
            [
              { text: 'Add Now', onPress: () => setCurrentScreen('emergencyContacts') },
              { text: 'Cancel', style: 'cancel', onPress: () => setCurrentScreen('home') }
            ]
          );
        } else {
          Alert.alert('Error', 'Failed to send SOS alert. Please try again.');
          setCurrentScreen('home');
        }
      }
    } catch (error) {
      console.error('SOS trigger failed:', error);
      Alert.alert('Error', 'Failed to trigger SOS. Please try again.');
      setCurrentScreen('home');
    }
  };

  const handleSOSCancelled = () => {
    setCurrentScreen('home');
    Alert.alert('SOS Cancelled', 'Emergency alert has been cancelled.');
  };

  const handleOTPVerified = async () => {
    try {
      // Stop audio recording
      const audioUri = await AudioRecordingService.stopRecording();
      
      // Calculate duration
      const duration = sosStartTime 
        ? Math.floor((new Date() - sosStartTime) / 1000) 
        : 0;
      
      // Stop SOS service
      SOSService.stopSOS();
      
      // Add to history
      const location = await SOSService.getCurrentLocation();
      const savedContacts = await SOSService.getEmergencyContacts();
      await HistoryService.addSOSEvent({
        duration,
        location,
        contacts: savedContacts,
        audioUri,
        status: 'completed'
      });
      
      // Reset states
      setSOSActive(false);
      setSOSStartTime(null);
      
      console.log('SOS completed and recorded to history');
    } catch (error) {
      console.error('Failed to complete SOS:', error);
    }
  };

  const handleHistoryNavigation = () => {
    setCurrentScreen('history');
  };

  const renderSOSCountdownScreen = () => (
    <SOSCountdownScreen 
      navigation={{ goBack: () => setCurrentScreen('home') }}
      onSOSTriggered={handleSOSTriggered}
      onSOSCancelled={handleSOSCancelled}
    />
  );

  const renderSOSCompletionScreen = () => (
    <SOSCompletionScreen 
      navigation={{ navigate: (screen) => setCurrentScreen(screen) }}
      sosService={SOSService}
      onOTPVerified={handleOTPVerified}
      onHistory={handleHistoryNavigation}
      sosDuration={sosStartTime ? Math.floor((new Date() - sosStartTime) / 1000) : 0}
    />
  );

  const renderHistoryScreen = () => (
    <HistoryScreen 
      navigation={{ goBack: () => setCurrentScreen('home') }}
    />
  );

  const renderVoiceSettingsScreen = () => (
    <VoiceSettingsScreen 
      navigation={{ goBack: () => setCurrentScreen('home') }}
    />
  );

  const renderEmergencyContactsScreen = () => {
    const EmergencyContactsScreen = require('./screens/EmergencyContactsScreen.js').default;
    const navigation = { goBack: () => setCurrentScreen('home') };
    return <EmergencyContactsScreen navigation={navigation} />;
  };

  const renderProfileEditScreen = () => (
    <View style={styles.profileEditContainer}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.profileEditHeader}>
        <TouchableOpacity 
          style={styles.profileBackButton}
          onPress={() => setCurrentScreen('home')}
        >
          <Text style={styles.profileBackText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.profileEditTitle}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.profileEditContent}>
        {/* Profile Picture Section */}
        <View style={styles.profilePictureSection}>
          <View style={styles.profilePictureContainer}>
            <View style={styles.profilePicture}>
              <View style={styles.profilePictureIcon} />
            </View>
            <TouchableOpacity 
              style={styles.cameraButton}
              onPress={() => Alert.alert('📷 Profile Picture', 'Camera functionality would open here to take or select a profile picture.')}
            >
              <Text style={styles.cameraButtonIcon}>📷</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Profile Form */}
        <View style={styles.profileForm}>
          {/* Name Field */}
          <View style={styles.profileFieldContainer}>
            <Text style={styles.profileFieldLabel}>Name</Text>
            <View style={styles.profileFieldRow}>
              <Text style={styles.profileFieldValue}>{userData.name || 'Kiran'}</Text>
              <TouchableOpacity 
                onPress={() => Alert.alert('✏️ Edit Name', 'Name editing functionality would open here.')}
              >
                <Text style={styles.profileEditFieldIcon}>✏️</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Mobile Number Field */}
          <View style={styles.profileFieldContainer}>
            <Text style={styles.profileFieldLabel}>Mobile No.</Text>
            <View style={styles.profileFieldRow}>
              <Text style={styles.profileFieldValue}>{userData.phoneNumber || '8431204256'}</Text>
            </View>
          </View>

          {/* Email Field */}
          <View style={styles.profileFieldContainer}>
            <Text style={styles.profileFieldLabel}>Email ID</Text>
            <View style={styles.profileFieldRow}>
              <Text style={[styles.profileFieldValue, styles.placeholderText]}>
                {userData.email || 'Enter your email ID'}
              </Text>
              <TouchableOpacity 
                onPress={() => Alert.alert('✏️ Edit Email', 'Email editing functionality would open here.')}
              >
                <Text style={styles.profileEditFieldIcon}>✏️</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Age Group Field */}
          <View style={styles.profileFieldContainer}>
            <Text style={styles.profileFieldLabel}>Age Group</Text>
            <View style={styles.profileFieldRow}>
              <Text style={[styles.profileFieldValue, styles.placeholderText]}>
                {userData.ageGroup || 'Select your age group'}
              </Text>
              <TouchableOpacity 
                onPress={() => Alert.alert('✏️ Edit Age Group', 'Age group selection would open here.')}
              >
                <Text style={styles.profileEditFieldIcon}>✏️</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Location Field */}
          <View style={styles.profileFieldContainer}>
            <Text style={styles.profileFieldLabel}>Location</Text>
            <View style={styles.profileFieldRow}>
              <Text style={[styles.profileFieldValue, styles.placeholderText]}>
                {userData.location || 'Select your location'}
              </Text>
              <TouchableOpacity 
                onPress={() => Alert.alert('✏️ Edit Location', 'Location selection would open here.')}
              >
                <Text style={styles.profileEditFieldIcon}>✏️</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
  // Render current screen based on state
  switch (currentScreen) {
    case 'otp':
      return renderOtpScreen();
    case 'pin':
      return renderPinScreen();
    case 'profile':
      return renderProfileScreen();
    case 'profileEdit':
      return renderProfileEditScreen();
    case 'friends':
      return renderFriendsScreen();
    case 'recording':
      return renderRecordingScreen();
    case 'recordingHistory':
      return renderRecordingHistoryScreen();
    case 'trackMe':
      return renderTrackMeScreen();
    case 'activeTracking':
      return renderActiveTrackingScreen();
    case 'sosCountdown':
      return renderSOSCountdownScreen();
    case 'sosCompletion':
      return renderSOSCompletionScreen();
    case 'history':
      return renderHistoryScreen();
    case 'voiceSettings':
      return renderVoiceSettingsScreen();
    case 'emergencyContacts':
      return renderEmergencyContactsScreen();
    case 'home':
      return renderHomeScreen();
    default:
      return renderPhoneScreen();
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 32,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e91e63',
  },
  languageText: {
    fontSize: 14,
    color: '#333',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 32,
  },
  inputLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 16,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    marginBottom: 32,
  },
  countryCodeContainer: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderRadius: 8,
    marginRight: 12,
    minWidth: 60,
    alignItems: 'center',
  },
  phoneNumberContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingVertical: 16,
  },
  countryCode: {
    fontSize: 16,
    color: '#333',
    marginRight: 8,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  continueButton: {
    backgroundColor: '#8e24aa',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 32,
  },
  continueButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  termsContainer: {
    marginTop: 'auto',
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  termsText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  backText: {
    fontSize: 16,
    color: '#8e24aa',
    textAlign: 'center',
    marginTop: 20,
  },
  
  // OTP Styles
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  otpInput: {
    width: 45,
    height: 50,
    borderWidth: 2,
    borderColor: '#8e24aa',
    borderRadius: 8,
    backgroundColor: '#f8f8f8',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  resendText: {
    fontSize: 14,
    color: '#8e24aa',
    textAlign: 'center',
    marginTop: 20,
    textDecorationLine: 'underline',
  },
  
  // PIN Styles
  pinContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    paddingHorizontal: 40,
  },
  pinInput: {
    width: 50,
    height: 50,
    borderWidth: 2,
    borderColor: '#8e24aa',
    borderRadius: 8,
    backgroundColor: '#f8f8f8',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  forgotText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
    textDecorationLine: 'underline',
  },
  
  // Profile Styles
  profileInputContainer: {
    marginBottom: 20,
  },
  profileLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  profileInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#f8f8f8',
  },
  
  // Home Screen Styles
  homeContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  homeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50,
    backgroundColor: '#ffffff',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  homeLogo: {
    fontSize: 24,
    marginRight: 6,
  },
  homeLogoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e91e63',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationButton: {
    marginRight: 16,
  },
  notificationIcon: {
    fontSize: 20,
  },
  menuIcon: {
    fontSize: 20,
  },
  trackMeSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  trackMeTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trackMeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  trackMeSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  voiceIndicator: {
    backgroundColor: '#4CAF50',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  voiceIndicatorIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  voiceIndicatorText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '600',
  },
  mapContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  mapLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  mapLoadingText: {
    fontSize: 16,
    color: '#666',
  },
  road: {
    backgroundColor: '#d0d0d0',
    position: 'absolute',
  },
  roadHorizontal1: {
    height: 3,
    width: '80%',
    top: '30%',
    left: '10%',
  },
  roadHorizontal2: {
    height: 3,
    width: '70%',
    top: '60%',
    left: '15%',
  },
  roadVertical1: {
    width: 3,
    height: '60%',
    top: '20%',
    left: '40%',
  },
  roadVertical2: {
    width: 3,
    height: '50%',
    top: '30%',
    right: '30%',
  },
  locationMarker: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: 'absolute',
  },
  markerBlue: {
    backgroundColor: '#4285f4',
  },
  markerGreen: {
    backgroundColor: '#34a853',
  },
  currentLocationContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -10 }, { translateY: -10 }],
  },
  currentLocationMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4285f4',
  },
  currentLocationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4285f4',
  },
  accuracyCircle: {
    position: 'absolute',
    top: -15,
    left: -15,
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(66, 133, 244, 0.3)',
    backgroundColor: 'rgba(66, 133, 244, 0.1)',
  },
  streetLabel: {
    position: 'absolute',
    fontSize: 10,
    color: '#666',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 2,
  },
  trackButtonContainer: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  trackMeButton: {
    backgroundColor: '#e91e63',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  trackMeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  googleAttribution: {
    position: 'absolute',
    bottom: 8,
    left: 8,
  },
  googleText: {
    fontSize: 10,
    color: '#666',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'center',
    paddingBottom: 20,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  navText: {
    fontSize: 12,
    color: '#666',
  },
  navTextActive: {
    color: '#e91e63',
    fontWeight: '600',
  },
  sosNavButton: {
    backgroundColor: '#ff4444',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    marginHorizontal: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  sosNavIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  sosNavText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  
  // Profile Menu Modal Styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  profileMenuModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#8e24aa',
  },
  profileMenuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#8e24aa',
  },
  profileMenuHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileMenuLogo: {
    fontSize: 24,
    marginRight: 8,
    color: '#ffffff',
  },
  profileMenuTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  profileMenuContent: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
  },
  userProfileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: 20,
  },
  userAvatar: {
    marginRight: 15,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e1bee7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ce93d8',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 14,
    color: '#666',
  },
  editButton: {
    padding: 8,
  },
  editIcon: {
    fontSize: 20,
  },
  menuOptions: {
    paddingHorizontal: 10,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  menuOptionIcon: {
    fontSize: 20,
    marginRight: 15,
    width: 25,
  },
  menuOptionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  
  // Profile Edit Screen Styles
  profileEditContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  profileEditHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#8e24aa',
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  profileBackButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileBackText: {
    fontSize: 24,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  profileEditTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  profileEditContent: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  profilePictureSection: {
    backgroundColor: '#f8f8f8',
    paddingVertical: 30,
    alignItems: 'center',
  },
  profilePictureContainer: {
    position: 'relative',
  },
  profilePicture: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e1bee7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePictureIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ce93d8',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraButtonIcon: {
    fontSize: 16,
  },
  profileForm: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  profileFieldContainer: {
    marginBottom: 25,
  },
  profileFieldLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  profileFieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 12,
  },
  profileFieldValue: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  placeholderText: {
    color: '#999',
  },
  profileEditFieldIcon: {
    fontSize: 18,
    color: '#8e24aa',
  },
});
