import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Card, Title, Paragraph, FAB } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { colors, spacing } from '../utils/theme';

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { getCurrentLocation, startTracking, isTracking, stopTracking } = useLocation();

  const handleSOS = async () => {
    try {
      Alert.alert(
        '🚨 SOS Alert',
        'This will send an emergency alert to your contacts with your location. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Send SOS', 
            style: 'destructive',
            onPress: async () => {
              try {
                const location = await getCurrentLocation();
                Alert.alert(
                  '✅ SOS Sent!',
                  `Emergency alert sent!\nLocation: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}\n\n(Demo mode - no actual notifications sent)`
                );
              } catch (error) {
                Alert.alert('Error', 'Failed to get location: ' + error.message);
              }
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'SOS failed: ' + error.message);
    }
  };

  const handleTrackMe = async () => {
    try {
      if (isTracking) {
        await stopTracking();
        Alert.alert('✅ Tracking Stopped', 'Live location tracking has been stopped.');
      } else {
        await startTracking(3600); // 1 hour
        Alert.alert('✅ Tracking Started', 'Live location sharing started for 1 hour.\n\n(Demo mode - share URL would be generated in real app)');
      }
    } catch (error) {
      Alert.alert('Error', 'Tracking failed: ' + error.message);
    }
  };

  const handleFakeCall = () => {
    Alert.alert(
      '📞 Fake Call',
      'This would simulate an incoming call to help you escape uncomfortable situations.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Start Fake Call', onPress: () => {
          Alert.alert('📞 Incoming Call...', 'Mom\n+1 (555) 123-4567\n\n(Demo mode - would show full-screen call interface)');
        }}
      ]
    );
  };

  const handleRecordSurroundings = () => {
    Alert.alert(
      '🎤 Record Surroundings',
      'This would start background recording for evidence.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Start Recording', onPress: () => {
          Alert.alert('🔴 Recording Started', 'Background recording started with timestamp and location.\n\n(Demo mode - would actually record in real app)');
        }}
      ]
    );
  };

  const handleSafetyTips = () => {
    Alert.alert(
      '🛡️ Safety Resources',
      'This would show:\n• Personal safety tips\n• Emergency helplines\n• Legal information\n• Self-defense guide\n\n(Demo mode - full content available in real app)'
    );
  };

  return (
    <View style={styles.container}>
      <Card style={styles.welcomeCard}>
        <Card.Content>
          <Title>Welcome, {user?.name || 'User'}!</Title>
          <Paragraph>Your safety is our priority. Tap any button below to access safety features.</Paragraph>
        </Card.Content>
      </Card>

      <View style={styles.buttonGrid}>
        <View style={styles.buttonRow}>
          <Button
            mode="contained"
            onPress={handleSOS}
            style={[styles.button, styles.sosButton]}
            labelStyle={styles.buttonLabel}
            icon="alert"
            contentStyle={styles.buttonContent}
          >
            SOS
          </Button>
          
          <Button
            mode="contained"
            onPress={handleTrackMe}
            style={[styles.button, styles.trackButton]}
            labelStyle={styles.buttonLabel}
            icon={isTracking ? "stop" : "map-marker"}
            contentStyle={styles.buttonContent}
          >
            {isTracking ? 'Stop Track' : 'Track Me'}
          </Button>
        </View>

        <View style={styles.buttonRow}>
          <Button
            mode="contained"
            onPress={handleFakeCall}
            style={[styles.button, styles.fakeCallButton]}
            labelStyle={styles.buttonLabel}
            icon="phone"
            contentStyle={styles.buttonContent}
          >
            Fake Call
          </Button>
          
          <Button
            mode="contained"
            onPress={handleRecordSurroundings}
            style={[styles.button, styles.recordButton]}
            labelStyle={styles.buttonLabel}
            icon="record"
            contentStyle={styles.buttonContent}
          >
            Record
          </Button>
        </View>

        <Button
          mode="outlined"
          onPress={handleSafetyTips}
          style={styles.safetyButton}
          icon="shield-account"
          contentStyle={styles.buttonContent}
        >
          Safety Tips & Resources
        </Button>
      </View>

      <FAB
        style={styles.fab}
        icon="logout"
        onPress={() => {
          Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', onPress: logout }
          ]);
        }}
        size="small"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  welcomeCard: {
    marginBottom: spacing.lg,
  },
  buttonGrid: {
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  button: {
    flex: 0.48,
    borderRadius: 12,
  },
  buttonContent: {
    height: 80,
    flexDirection: 'column',
  },
  buttonLabel: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  sosButton: {
    backgroundColor: colors.sos,
  },
  trackButton: {
    backgroundColor: colors.info,
  },
  fakeCallButton: {
    backgroundColor: colors.primary,
  },
  recordButton: {
    backgroundColor: colors.warning,
  },
  safetyButton: {
    marginTop: spacing.md,
    borderColor: colors.success,
    borderWidth: 2,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.gray,
  },
});