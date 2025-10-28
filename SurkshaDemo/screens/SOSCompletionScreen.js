import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const SOSCompletionScreen = ({ 
  navigation, 
  sosService, 
  onOTPVerified, 
  onHistory,
  sosDuration 
}) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [showCongrats, setShowCongrats] = useState(false);

  const handleOTPChange = (value, index) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = `otp_${index + 1}`;
      // This would need proper ref handling in production
    }
  };

  const handleVerifyOTP = () => {
    const enteredOTP = otp.join('');
    
    if (enteredOTP.length !== 6) {
      Alert.alert('Error', 'Please enter the complete 6-digit OTP');
      return;
    }

    if (sosService.verifyOTP(enteredOTP)) {
      // OTP verified successfully
      setShowCongrats(true);
      onOTPVerified();
    } else {
      Alert.alert('Invalid OTP', 'The OTP you entered is incorrect. Please try again.');
      setOtp(['', '', '', '', '', '']);
    }
  };

  const handleOk = () => {
    setShowCongrats(false);
    navigation.navigate('home');
  };

  const handleHistory = () => {
    setShowCongrats(false);
    onHistory();
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#ff4757" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logoEmoji}>🛡️</Text>
        <Text style={styles.logoText}>Stree Raksha</Text>
      </View>

      {/* Status Message */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>Help is on the way</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <Text style={styles.instructionText}>
          Enter the Safe OTP sent to your contacts to stop the emergency alert
        </Text>
        
        {/* OTP Input */}
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              style={styles.otpInput}
              value={digit}
              onChangeText={(value) => handleOTPChange(value, index)}
              keyboardType="numeric"
              maxLength={1}
              textAlign="center"
              placeholderTextColor="#ffffff80"
            />
          ))}
        </View>

        {/* Verify Button */}
        <TouchableOpacity 
          style={styles.verifyButton}
          onPress={handleVerifyOTP}
        >
          <Text style={styles.verifyButtonText}>Verify OTP</Text>
        </TouchableOpacity>

        {/* Help Text */}
        <Text style={styles.helpText}>
          The OTP has been sent to your emergency contacts via SMS. 
          Ask them to send you the code to stop the alert.
        </Text>
      </View>

      {/* Congratulations Modal */}
      <Modal
        visible={showCongrats}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCongrats(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.congratsContainer}>
            <Text style={styles.congratsTitle}>Congrats!</Text>
            
            {/* Congratulations Image/Icon */}
            <View style={styles.congratsImageContainer}>
              <View style={styles.congratsImage}>
                <View style={styles.personIcon}>
                  <View style={styles.personHead} />
                  <View style={styles.personBody} />
                </View>
              </View>
            </View>

            <Text style={styles.congratsMessage}>
              Thank you for entering the Safe OTP!
            </Text>
            
            <Text style={styles.sosStatusText}>
              SOS has now stopped.
            </Text>
            
            <Text style={styles.historyText}>
              You can see the recorded SOS information in the SOS History.
            </Text>

            {/* Action Buttons */}
            <View style={styles.congratsButtonContainer}>
              <TouchableOpacity 
                style={styles.okButton}
                onPress={handleOk}
              >
                <Text style={styles.okButtonText}>Ok</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.historyButton}
                onPress={handleHistory}
              >
                <Text style={styles.historyButtonText}>History</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  statusContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  statusText: {
    fontSize: 18,
    color: '#ffffff',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 16,
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 40,
    gap: 10,
  },
  otpInput: {
    width: 45,
    height: 55,
    borderWidth: 2,
    borderColor: '#ffffff',
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  verifyButton: {
    backgroundColor: '#ffffff',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginBottom: 30,
  },
  verifyButtonText: {
    color: '#ff4757',
    fontSize: 16,
    fontWeight: '600',
  },
  helpText: {
    fontSize: 14,
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 20,
    opacity: 0.8,
    paddingHorizontal: 20,
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  congratsContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  congratsTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#e91e63',
    marginBottom: 20,
    fontFamily: 'cursive', // Would need custom font in production
  },
  congratsImageContainer: {
    marginBottom: 20,
  },
  congratsImage: {
    width: 120,
    height: 120,
    backgroundColor: '#fce4ec',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#e91e63',
  },
  personIcon: {
    alignItems: 'center',
  },
  personHead: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#d2691e',
    marginBottom: 5,
  },
  personBody: {
    width: 40,
    height: 50,
    backgroundColor: '#e91e63',
    borderRadius: 20,
  },
  congratsMessage: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: '600',
  },
  sosStatusText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  historyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
  },
  congratsButtonContainer: {
    flexDirection: 'row',
    gap: 15,
  },
  okButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#e91e63',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  okButtonText: {
    color: '#e91e63',
    fontSize: 16,
    fontWeight: '600',
  },
  historyButton: {
    backgroundColor: '#6b1b7f',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  historyButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SOSCompletionScreen;