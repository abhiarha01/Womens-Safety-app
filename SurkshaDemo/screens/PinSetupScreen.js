import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PinSetupScreen = ({ navigation, route }) => {
  const [pin, setPin] = useState(['', '', '', '']);
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const { phoneNumber } = route.params;
  
  const inputRefs = useRef([]);

  const handlePinChange = (value, index) => {
    if (value.length > 1) return; // Only allow single digits
    
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);

    // Auto focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key, index) => {
    if (key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleContinue = async () => {
    const pinCode = pin.join('');
    
    if (pinCode.length !== 4) {
      Alert.alert('Error', 'Please enter a 4-digit PIN');
      return;
    }

    setLoading(true);
    
    try {
      // Store user data temporarily
      const userData = {
        phoneNumber,
        pin: pinCode, // In production, hash this
        createdAt: new Date().toISOString()
      };
      
      await AsyncStorage.setItem('tempUserData', JSON.stringify(userData));
      
      navigation.navigate('ProfileSetup', { phoneNumber, pin: pinCode });
    } catch (error) {
      Alert.alert('Error', 'Failed to save PIN. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Forgot Password',
      'This feature will help you reset your PIN using your registered phone number.',
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoEmoji}>🛡️</Text>
        <Text style={styles.logoText}>🛡️ Stree Raksha</Text>
        </View>
        
        <View style={styles.languageSelector}>
          <Text style={styles.flagEmoji}>🇬🇧</Text>
          <Text style={styles.languageText}>English</Text>
          <Text style={styles.dropdown}>▼</Text>
        </View>
      </View>

      {/* Title */}
      <Text style={styles.title}>Password</Text>

      {/* PIN Input Section */}
      <Text style={styles.inputLabel}>Enter 4 digit PIN</Text>
      
      <View style={styles.pinContainer}>
        {pin.map((digit, index) => (
          <TextInput
            key={index}
            ref={ref => inputRefs.current[index] = ref}
            style={styles.pinInput}
            value={showPin ? digit : (digit ? '●' : '')}
            onChangeText={(value) => handlePinChange(value, index)}
            onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
            keyboardType="numeric"
            maxLength={1}
            secureTextEntry={false} // We handle masking manually
            textAlign="center"
          />
        ))}
        
        <TouchableOpacity 
          style={styles.showToggle}
          onPress={() => setShowPin(!showPin)}
        >
          <Text style={styles.showToggleText}>
            {showPin ? '👁️' : '👁️‍🗨️'} {showPin ? 'Hide' : 'Show'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Forgot Password Link */}
      <TouchableOpacity onPress={handleForgotPassword}>
        <Text style={styles.forgotPassword}>Forgot Password?</Text>
      </TouchableOpacity>

      {/* Continue Button */}
      <TouchableOpacity 
        style={[styles.continueButton, loading && styles.disabledButton]}
        onPress={handleContinue}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.continueButtonText}>Continue</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 32,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoEmoji: {
    fontSize: 32,
    marginRight: 8,
  },
  logoText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#e91e63',
    letterSpacing: 1,
  },
  languageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  flagEmoji: {
    fontSize: 18,
    marginRight: 4,
  },
  languageText: {
    fontSize: 14,
    color: '#333',
    marginRight: 4,
  },
  dropdown: {
    fontSize: 12,
    color: '#666',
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
    marginBottom: 24,
  },
  pinContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  pinInput: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f8f8f8',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  showToggle: {
    marginLeft: 16,
    padding: 8,
  },
  showToggleText: {
    fontSize: 14,
    color: '#666',
    flexDirection: 'row',
    alignItems: 'center',
  },
  forgotPassword: {
    fontSize: 14,
    color: '#333',
    textDecorationLine: 'underline',
    marginBottom: 48,
  },
  continueButton: {
    backgroundColor: '#8e24aa',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 32,
  },
  disabledButton: {
    opacity: 0.6,
  },
  continueButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PinSetupScreen;