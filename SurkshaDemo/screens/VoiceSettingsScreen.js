import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import VoiceRecognitionService from '../services/VoiceRecognitionService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const VoiceSettingsScreen = ({ navigation }) => {
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [testMode, setTestMode] = useState(false);

  useEffect(() => {
    loadVoiceSettings();
    updateStatus();
  }, []);

  const loadVoiceSettings = async () => {
    try {
      const savedSetting = await AsyncStorage.getItem('voiceActivationEnabled');
      if (savedSetting !== null) {
        setVoiceEnabled(JSON.parse(savedSetting));
      }
    } catch (error) {
      console.error('Failed to load voice settings:', error);
    }
  };

  const updateStatus = () => {
    const status = VoiceRecognitionService.getStatus();
    setIsListening(status.isListening);
  };

  const handleToggleVoice = async (enabled) => {
    try {
      setVoiceEnabled(enabled);
      await AsyncStorage.setItem('voiceActivationEnabled', JSON.stringify(enabled));
      
      if (enabled) {
        const available = await VoiceRecognitionService.checkPermissions();
        if (!available) {
          Alert.alert(
            'Voice Recognition Unavailable',
            'Voice recognition is not available on this device or permissions are not granted.',
            [{ text: 'OK' }]
          );
          setVoiceEnabled(false);
          await AsyncStorage.setItem('voiceActivationEnabled', JSON.stringify(false));
          return;
        }
        
        Alert.alert(
          '🎤 Voice Activation Enabled',
          'Stree Raksha is now listening for "Stree Raksha save me" to trigger emergency SOS.\n\nThis feature will work in the background when the app is active.',
          [{ text: 'Got it!' }]
        );
      } else {
        await VoiceRecognitionService.stopListening();
        Alert.alert(
          '🔇 Voice Activation Disabled',
          'Voice activation has been turned off. You can still trigger SOS manually.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Failed to toggle voice activation:', error);
      Alert.alert('Error', 'Failed to update voice activation setting.');
    }
  };

  const handleTestVoice = () => {
    setTestMode(true);
    Alert.alert(
      '🎤 Voice Test Mode',
      'Say "Stree Raksha save me" to test voice recognition. This will NOT trigger actual SOS.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => setTestMode(false)
        },
        {
          text: 'Start Test',
          onPress: startVoiceTest
        }
      ]
    );
  };

  const startVoiceTest = async () => {
    try {
      await VoiceRecognitionService.startListening(() => {
        setTestMode(false);
        Alert.alert(
          '✅ Voice Test Successful!',
          'Voice trigger phrase detected successfully. Voice activation is working correctly.',
          [{ text: 'Great!' }]
        );
      });
      
      setTimeout(() => {
        if (testMode) {
          VoiceRecognitionService.stopListening();
          setTestMode(false);
          Alert.alert(
            'Test Complete',
            'Voice test timed out. Make sure to speak clearly and try again if needed.',
            [{ text: 'OK' }]
          );
        }
      }, 10000); // 10 second test timeout
      
    } catch (error) {
      console.error('Voice test failed:', error);
      setTestMode(false);
      Alert.alert('Test Failed', 'Voice recognition test failed. Please check your microphone permissions.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Voice Settings</Text>
        
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Voice Activation Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎤 Voice Activation</Text>
          <Text style={styles.sectionDescription}>
            Enable voice activation to trigger SOS emergency alerts by saying "Stree Raksha save me"
          </Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Enable Voice Activation</Text>
              <Text style={styles.settingSubtitle}>
                {voiceEnabled ? 'Listening for voice commands' : 'Voice commands disabled'}
              </Text>
            </View>
            
            <Switch
              value={voiceEnabled}
              onValueChange={handleToggleVoice}
              trackColor={{ false: '#ccc', true: '#e91e63' }}
              thumbColor={voiceEnabled ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Trigger Phrase Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🗣️ Trigger Phrase</Text>
          <View style={styles.phraseContainer}>
            <Text style={styles.triggerPhrase}>"Stree Raksha save me"</Text>
            <Text style={styles.phraseNote}>
              Speak this phrase clearly to activate emergency SOS
            </Text>
          </View>
          
          <Text style={styles.variationsTitle}>Recognized variations:</Text>
          <View style={styles.variationsList}>
            <Text style={styles.variationItem}>• "Stree Raksha help me"</Text>
            <Text style={styles.variationItem}>• "Stree Raksha emergency"</Text>
            <Text style={styles.variationItem}>• "Help me Stree Raksha"</Text>
            <Text style={styles.variationItem}>• "Emergency Stree Raksha"</Text>
          </View>
        </View>

        {/* Status Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Status</Text>
          <View style={styles.statusContainer}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Voice Recognition:</Text>
              <Text style={[styles.statusValue, { color: voiceEnabled ? '#4CAF50' : '#999' }]}>
                {voiceEnabled ? 'Enabled' : 'Disabled'}
              </Text>
            </View>
            
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Listening Status:</Text>
              <Text style={[styles.statusValue, { color: isListening ? '#4CAF50' : '#999' }]}>
                {isListening ? 'Active' : 'Inactive'}
              </Text>
            </View>
          </View>
        </View>

        {/* Test Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔧 Test Voice Recognition</Text>
          <Text style={styles.sectionDescription}>
            Test if voice recognition is working properly without triggering actual SOS
          </Text>
          
          <TouchableOpacity 
            style={[styles.testButton, !voiceEnabled && styles.testButtonDisabled]}
            onPress={handleTestVoice}
            disabled={!voiceEnabled || testMode}
          >
            <Text style={[styles.testButtonText, !voiceEnabled && styles.testButtonTextDisabled]}>
              {testMode ? '🎤 Testing...' : '🔬 Test Voice Recognition'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Development Build Notice */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🛠️ Development Build Required</Text>
          <View style={styles.devBuildNotice}>
            <Text style={styles.devBuildText}>
              Full voice recognition functionality requires a development build. In Expo Go, you'll see a demo mode with simulated triggers.
            </Text>
            <Text style={styles.devBuildSubtext}>
              For production apps: Run 'npx expo run:ios' or 'npx expo run:android'
            </Text>
          </View>
        </View>

        {/* Important Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚠️ Important Notes</Text>
          <View style={styles.notesList}>
            <Text style={styles.noteItem}>
              • Voice activation works only when the app is active
            </Text>
            <Text style={styles.noteItem}>
              • Requires microphone permissions
            </Text>
            <Text style={styles.noteItem}>
              • May not work in noisy environments
            </Text>
            <Text style={styles.noteItem}>
              • Always have manual SOS button as backup
            </Text>
            <Text style={styles.noteItem}>
              • Voice recognition uses device resources
            </Text>
          </View>
        </View>
      </ScrollView>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#333',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  phraseContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e91e63',
  },
  triggerPhrase: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e91e63',
    textAlign: 'center',
    marginBottom: 8,
  },
  phraseNote: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  variationsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  variationsList: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
  },
  variationItem: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  statusContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  testButton: {
    backgroundColor: '#e91e63',
    borderRadius: 25,
    paddingVertical: 12,
    alignItems: 'center',
  },
  testButtonDisabled: {
    backgroundColor: '#ccc',
  },
  testButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  testButtonTextDisabled: {
    color: '#999',
  },
  notesList: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
  },
  noteItem: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
  devBuildNotice: {
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  devBuildText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
    marginBottom: 8,
  },
  devBuildSubtext: {
    fontSize: 12,
    color: '#856404',
    fontStyle: 'italic',
  },
});

export default VoiceSettingsScreen;