import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Button, Card, Title, Paragraph } from 'react-native-paper';
import { Provider as PaperProvider } from 'react-native-paper';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  const handleDemoLogin = () => {
    setUser({ name: 'Demo User', email: 'demo@surksha.com' });
    setIsLoggedIn(true);
    Alert.alert('✅ Welcome!', 'You are now logged in to the Surksha demo app!');
  };

  const handleSOS = () => {
    Alert.alert(
      '🚨 SOS Alert',
      'This is a demo of the SOS feature. In a real app, this would:\n\n• Get your current location\n• Send alerts to emergency contacts\n• Notify authorities\n• Record audio/video evidence\n\nDemo mode active - no actual alerts sent.',
      [{ text: 'OK' }]
    );
  };

  const handleTrackMe = () => {
    Alert.alert(
      '📍 Live Tracking',
      'This is a demo of live location tracking. In a real app, this would:\n\n• Start GPS tracking\n• Share live location with trusted contacts\n• Generate shareable tracking URL\n• Continue tracking in background\n\nDemo mode active - no actual tracking started.',
      [{ text: 'OK' }]
    );
  };

  const handleFakeCall = () => {
    Alert.alert(
      '📞 Fake Call',
      'This is a demo of the fake call feature. In a real app, this would:\n\n• Show a realistic incoming call screen\n• Allow you to escape uncomfortable situations\n• Customize caller name and number\n• Work even when app is in background\n\nDemo mode active - showing this alert instead.',
      [{ text: 'OK' }]
    );
  };

  const handleSafetyTips = () => {
    Alert.alert(
      '🛡️ Safety Resources',
      'This is a demo of safety resources. In a real app, you would see:\n\n• Personal safety tips\n• Emergency helpline numbers\n• Legal information\n• Self-defense guides\n• Local emergency services\n\nDemo mode active - showing this overview instead.',
      [{ text: 'OK' }]
    );
  };

  if (!isLoggedIn) {
    return (
      <PaperProvider>
        <View style={styles.container}>
          <StatusBar style="light" backgroundColor="#C2185B" />
          <View style={styles.content}>
            <Card style={styles.card}>
              <Card.Content>
                <Title style={styles.title}>🛡️ Surksha</Title>
                <Paragraph style={styles.subtitle}>Women Safety App Demo</Paragraph>
                
                <Text style={styles.description}>
                  Welcome to the Surksha demo app! This demonstrates all the key safety features:
                  {"\n\n"}• 🚨 SOS Emergency Alerts{"\n"}
                  • 📍 Live Location Tracking{"\n"}
                  • 📞 Fake Call Feature{"\n"}
                  • 🎤 Background Recording{"\n"}
                  • 🛡️ Safety Resources{"\n\n"}
                  Tap the demo button to start testing!
                </Text>

                <Button
                  mode="contained"
                  onPress={handleDemoLogin}
                  style={styles.demoButton}
                  buttonColor="#4CAF50"
                >
                  🎯 Start Demo
                </Button>
              </Card.Content>
            </Card>
          </View>
        </View>
      </PaperProvider>
    );
  }

  return (
    <PaperProvider>
      <View style={styles.container}>
        <StatusBar style="light" backgroundColor="#C2185B" />
        
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🛡️ Surksha Demo</Text>
          <Text style={styles.welcomeText}>Welcome, {user?.name}!</Text>
        </View>

        <View style={styles.content}>
          <Card style={styles.welcomeCard}>
            <Card.Content>
              <Paragraph>Your safety is our priority. All features are in demo mode - tap any button to see how they work!</Paragraph>
            </Card.Content>
          </Card>

          <View style={styles.buttonGrid}>
            <View style={styles.buttonRow}>
              <Button
                mode="contained"
                onPress={handleSOS}
                style={[styles.button, { backgroundColor: '#F44336' }]}
                icon="alert"
              >
                SOS
              </Button>
              
              <Button
                mode="contained"
                onPress={handleTrackMe}
                style={[styles.button, { backgroundColor: '#2196F3' }]}
                icon="map-marker"
              >
                Track Me
              </Button>
            </View>

            <View style={styles.buttonRow}>
              <Button
                mode="contained"
                onPress={handleFakeCall}
                style={[styles.button, { backgroundColor: '#E91E63' }]}
                icon="phone"
              >
                Fake Call
              </Button>
              
              <Button
                mode="contained"
                onPress={handleSafetyTips}
                style={[styles.button, { backgroundColor: '#4CAF50' }]}
                icon="shield-account"
              >
                Safety Tips
              </Button>
            </View>
          </View>

          <Button
            mode="outlined"
            onPress={() => {
              setIsLoggedIn(false);
              setUser(null);
              Alert.alert('👋 Logged Out', 'Thanks for trying the Surksha demo!');
            }}
            style={styles.logoutButton}
          >
            Logout
          </Button>
        </View>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#E91E63',
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginTop: 5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    marginBottom: 20,
  },
  welcomeCard: {
    marginBottom: 20,
  },
  title: {
    textAlign: 'center',
    fontSize: 32,
    marginBottom: 10,
    color: '#E91E63',
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 18,
    marginBottom: 20,
    color: '#666',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
    textAlign: 'left',
  },
  demoButton: {
    marginTop: 10,
    height: 50,
  },
  buttonGrid: {
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  button: {
    flex: 0.48,
    height: 70,
    justifyContent: 'center',
  },
  logoutButton: {
    marginTop: 20,
    borderColor: '#666',
  },
});
