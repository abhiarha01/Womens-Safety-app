# Voice Activation Setup - Suraksha App

## Overview
The Suraksha app includes voice activation functionality that allows users to trigger SOS emergency alerts by saying "Suraksha save me". This feature uses speech recognition technology to continuously listen for the trigger phrase.

## 🎤 Trigger Phrases
The system recognizes these variations:
- **Primary**: "Suraksha save me"
- "Suraksha help me"  
- "Suraksha emergency"
- "Help me Suraksha"
- "Save me Suraksha"
- "Emergency Suraksha"

## 🔧 Development Build Required

### Why Development Build?
Voice recognition requires native modules that aren't supported in Expo Go. The app uses `@react-native-voice/voice` library which needs direct access to device microphone and speech recognition APIs.

### Current Implementation
- **Expo Go**: Demo mode with simulated triggers after 10 seconds
- **Development Build**: Full voice recognition functionality

## 🚀 Building for Production

### 1. Install Dependencies
```bash
npm install
npx expo install expo-speech @react-native-voice/voice
```

### 2. Create Development Build

#### For iOS:
```bash
npx expo run:ios
```

#### For Android:
```bash
npx expo run:android
```

### 3. Enable Voice Recognition
In `services/VoiceRecognitionService.js`, uncomment the production code:

```javascript
// Uncomment these lines for production builds:
import Voice from '@react-native-voice/voice';

// In startRecognition method:
await Voice.start('en-US', {
  EXTRA_LANGUAGE_MODEL: 'LANGUAGE_MODEL_FREE_FORM',
  EXTRA_CALLING_PACKAGE: 'com.suraksha.app',
  EXTRA_PARTIAL_RESULTS: true,
  REQUEST_PERMISSIONS_AUTO: true,
});

// In stopListening method:
await Voice.stop();
await Voice.cancel();
await Voice.destroy();

// In checkPermissions method:
const available = await Voice.isAvailable();
```

## 📱 Permissions Required

### iOS (app.json)
```json
"ios": {
  "infoPlist": {
    "NSMicrophoneUsageDescription": "This app uses the microphone for voice-activated SOS emergency alerts.",
    "NSSpeechRecognitionUsageDescription": "This app uses speech recognition to detect emergency voice commands."
  }
}
```

### Android (app.json)
```json
"android": {
  "permissions": [
    "android.permission.RECORD_AUDIO",
    "android.permission.INTERNET",
    "android.permission.SYSTEM_ALERT_WINDOW"
  ]
}
```

## 🎯 How It Works

1. **Initialization**: Voice service starts when app launches (if enabled)
2. **Continuous Listening**: Background speech recognition runs continuously
3. **Phrase Detection**: Uses fuzzy matching to recognize trigger phrases
4. **SOS Trigger**: Automatically initiates SOS countdown when phrase detected
5. **Error Handling**: Auto-restarts recognition on errors or timeouts

## 📊 Voice Settings Screen

Users can:
- ✅ Enable/disable voice activation
- 🧪 Test voice recognition
- 📊 View listening status  
- ⚙️ See recognized phrase variations
- 📖 Read important usage notes

## ⚠️ Important Considerations

### Performance
- Voice recognition uses device resources (CPU, battery)
- Continuous listening may impact performance on older devices
- Consider implementing power-saving modes

### Privacy
- All speech processing happens on-device
- No audio data is transmitted to servers
- Users have full control to enable/disable

### Reliability
- May not work in noisy environments
- Accuracy depends on device microphone quality
- Always provide manual SOS button as backup

### Network
- Voice recognition works offline
- Only SMS sending requires network connectivity

## 🔄 Integration with SOS System

When voice trigger is detected:
1. Calls the same `handleSOSButtonPress()` function as manual trigger
2. Follows identical SOS flow (countdown → SMS → audio recording → OTP)
3. Logged in history with same format as manual triggers

## 🛠️ Troubleshooting

### Common Issues:

**Voice not working in Expo Go**
- Expected behavior - use development build

**Permission denied**
- Check microphone permissions in device settings
- Ensure app.json includes required permissions

**Recognition not accurate**
- Test in quiet environment
- Speak clearly and at normal volume
- Check device microphone is working

**Battery drain**
- Voice recognition is resource-intensive
- Implement usage monitoring
- Consider automatic disable after extended use

## 📈 Future Enhancements

- **Custom wake words**: Allow users to set custom trigger phrases
- **Language support**: Multi-language recognition
- **Offline training**: Device-specific voice training
- **Background modes**: Work when app is backgrounded (requires additional permissions)
- **Voice feedback**: Audio confirmation of trigger detection
- **Noise filtering**: Better performance in noisy environments

## 🔐 Security Notes

- Voice activation bypasses normal app security (no PIN required)
- Consider adding voice authentication for high-security deployments
- Log all voice triggers for audit purposes
- Implement rate limiting to prevent accidental triggers

---

**Remember**: Voice activation is a supplementary feature. Always ensure manual SOS triggers work reliably as the primary emergency mechanism.