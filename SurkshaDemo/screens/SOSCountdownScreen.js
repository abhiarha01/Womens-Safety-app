import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  BackHandler
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const SOSCountdownScreen = ({ navigation, onSOSTriggered, onSOSCancelled }) => {
  const [countdown, setCountdown] = useState(5);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    // Disable back button during countdown
    const backAction = () => {
      return true; // Prevent default back action
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    if (!isActive) return;

    if (countdown === 0) {
      // SOS triggered automatically
      setIsActive(false);
      onSOSTriggered();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, isActive, onSOSTriggered]);

  const handleCancel = () => {
    setIsActive(false);
    onSOSCancelled();
  };

  const handleSkip = () => {
    setIsActive(false);
    onSOSTriggered();
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#ff4757" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logoEmoji}>🛡️</Text>
        <Text style={styles.logoText}>Stree Raksha</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <Text style={styles.title}>Notifying your SOS contacts in</Text>
        
        {/* Countdown Circle */}
        <View style={styles.countdownContainer}>
          <View style={styles.countdownCircle}>
            <Text style={styles.countdownNumber}>{countdown}</Text>
          </View>
        </View>
      </View>

      {/* Bottom Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={handleCancel}
        >
          <Text style={styles.cancelButtonText}>Cancel SOS</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.skipButton}
          onPress={handleSkip}
        >
          <Text style={styles.skipButtonText}>Skip Countdown</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ff4757',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingBottom: 20,
  },
  logoEmoji: {
    fontSize: 28,
    marginRight: 8,
  },
  logoText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 20,
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 80,
    fontWeight: '500',
  },
  countdownContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  countdownNumber: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#ff4757',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 50,
    gap: 15,
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#ffffff',
    borderRadius: 25,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  cancelButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  skipButton: {
    backgroundColor: '#2c2c54',
    borderRadius: 25,
    paddingVertical: 15,
    alignItems: 'center',
  },
  skipButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SOSCountdownScreen;