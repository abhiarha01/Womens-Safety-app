// import Voice from '@react-native-voice/voice'; // Commented out for Expo Go compatibility
import { Platform, Alert } from 'react-native';

class VoiceRecognitionService {
  constructor() {
    this.isListening = false;
    this.triggerPhrase = 'stree raksha save me';
    this.onTriggerCallback = null;
    this.isEnabled = false;
    this.recognition = null;
    
    this.initializeVoice();
  }

  initializeVoice() {
    // Voice recognition initialization
    console.log('Voice recognition service initialized');
    // Note: Full voice recognition requires development build
  }

  async startListening(onTriggerCallback) {
    try {
      console.log('Starting voice recognition for: "' + this.triggerPhrase + '"');
      
      this.onTriggerCallback = onTriggerCallback;
      this.isEnabled = true;
      
      // Check if running in Expo Go
      if (__DEV__ && Platform.OS !== 'web') {
        Alert.alert(
          '🎤 Voice Recognition (Demo Mode)',
          'Voice recognition requires a development build to work fully. In demo mode, you can test with a simulated trigger after 10 seconds.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {
                this.isEnabled = false;
                return false;
              }
            },
            {
              text: 'Demo Mode',
              onPress: () => this.startDemoMode()
            }
          ]
        );
      } else {
        // Start actual recognition on native builds
        await this.startRecognition();
      }
      
      return true;
    } catch (error) {
      console.error('Failed to start voice recognition:', error);
      return false;
    }
  }
  
  startDemoMode() {
    console.log('Starting demo mode - simulated trigger in 10 seconds');
    this.isListening = true;
    
    setTimeout(() => {
      if (this.isEnabled) {
        console.log('🚨 DEMO: Simulated voice trigger detected!');
        this.handleTriggerDetected();
      }
    }, 10000);
  }

  async startRecognition() {
    try {
      if (!this.isEnabled) return;
      
      // This would use actual Voice recognition in development build
      console.log('Voice recognition started (requires development build)');
      this.isListening = true;
      
      // For production apps, uncomment and use:
      // await Voice.start('en-US', {
      //   EXTRA_LANGUAGE_MODEL: 'LANGUAGE_MODEL_FREE_FORM',
      //   EXTRA_CALLING_PACKAGE: 'com.suraksha.app',
      //   EXTRA_PARTIAL_RESULTS: true,
      //   REQUEST_PERMISSIONS_AUTO: true,
      // });
      
    } catch (error) {
      console.error('Error starting recognition:', error);
      this.scheduleRestart();
    }
  }

  async stopListening() {
    try {
      this.isEnabled = false;
      this.isListening = false;
      
      // For production apps, uncomment:
      // await Voice.stop();
      // await Voice.cancel();
      // await Voice.destroy();
      
      console.log('Voice recognition stopped');
    } catch (error) {
      console.error('Error stopping voice recognition:', error);
    }
  }

  scheduleRestart() {
    if (!this.isEnabled) return;
    
    setTimeout(() => {
      if (this.isEnabled && !this.isListening) {
        console.log('Restarting voice recognition...');
        this.startRecognition();
      }
    }, 2000); // Restart after 2 seconds
  }

  onSpeechStart(e) {
    console.log('Speech recognition started');
  }

  onSpeechRecognized(e) {
    console.log('Speech recognized');
  }

  onSpeechEnd(e) {
    console.log('Speech recognition ended');
    this.isListening = false;
    
    // Automatically restart if still enabled
    this.scheduleRestart();
  }

  onSpeechError(e) {
    console.log('Speech recognition error:', e.error);
    this.isListening = false;
    
    // Restart on error if still enabled
    this.scheduleRestart();
  }

  onSpeechResults(e) {
    const results = e.value || [];
    console.log('Speech results:', results);
    
    this.checkForTriggerPhrase(results);
  }

  onSpeechPartialResults(e) {
    const partialResults = e.value || [];
    console.log('Partial results:', partialResults);
    
    // Also check partial results for faster response
    this.checkForTriggerPhrase(partialResults);
  }

  onSpeechVolumeChanged(e) {
    // Optional: Could add volume-based feedback
  }

  checkForTriggerPhrase(results) {
    if (!results || !Array.isArray(results)) return;
    
    for (const result of results) {
      const normalizedResult = result.toLowerCase().trim();
      console.log('Checking result:', normalizedResult);
      
      if (this.isTriggerPhraseDetected(normalizedResult)) {
        console.log('🚨 TRIGGER PHRASE DETECTED: "' + normalizedResult + '"');
        this.handleTriggerDetected();
        break;
      }
    }
  }

  isTriggerPhraseDetected(text) {
    // Check for exact match
    if (text === this.triggerPhrase) {
      return true;
    }
    
    // Check for variations and partial matches
    const triggerWords = this.triggerPhrase.split(' ');
    const textWords = text.split(' ');
    
    // Check if all trigger words are present
    const allWordsPresent = triggerWords.every(word => 
      textWords.some(textWord => 
        textWord.includes(word) || word.includes(textWord)
      )
    );
    
    if (allWordsPresent) {
      return true;
    }
    
    // Check for common variations
    const variations = [
      'stree raksha save me',
      'stree raksha help me',
      'stree raksha emergency',
      'stree raksa save me',
      'stree raksha save me',
      'help me stree raksha',
      'save me stree raksha',
      'emergency stree raksha'
    ];
    
    return variations.some(variation => 
      text.includes(variation) || 
      this.fuzzyMatch(text, variation, 0.8)
    );
  }

  fuzzyMatch(str1, str2, threshold = 0.8) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    const similarity = (longer.length - editDistance) / longer.length;
    
    return similarity >= threshold;
  }

  levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  handleTriggerDetected() {
    if (this.onTriggerCallback && typeof this.onTriggerCallback === 'function') {
      console.log('Executing SOS trigger callback');
      this.onTriggerCallback();
    }
  }

  async checkPermissions() {
    try {
      // For demo purposes, return true
      // In production, uncomment: const available = await Voice.isAvailable();
      const available = true; // Demo mode
      console.log('Voice recognition available:', available);
      return available;
    } catch (error) {
      console.error('Error checking voice permissions:', error);
      return false;
    }
  }

  getStatus() {
    return {
      isListening: this.isListening,
      isEnabled: this.isEnabled,
      triggerPhrase: this.triggerPhrase
    };
  }
}

export default new VoiceRecognitionService();