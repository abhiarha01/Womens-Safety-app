import React, { useState } from 'react';
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Card, Title, Paragraph } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../utils/theme';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, register, error, clearError } = useAuth();

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!isLogin && (!name || !phone)) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    clearError();

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password, phone);
      }
    } catch (err) {
      console.log('Auth error:', err);
      Alert.alert('Error', error || err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    Alert.alert(
      '🎯 Demo Mode',
      'This will create a demo account for testing all features.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: async () => {
            setEmail('demo@surksha.com');
            setPassword('demo123');
            setName('Demo User');
            setPhone('+1234567890');
            
            setLoading(true);
            try {
              await register('Demo User', 'demo@surksha.com', 'demo123', '+1234567890', [
                { name: 'Emergency Contact', phone: '+1234567890', email: 'emergency@example.com' }
              ]);
            } catch (err) {
              // If registration fails (user exists), try login
              try {
                await login('demo@surksha.com', 'demo123');
              } catch (loginErr) {
                Alert.alert('Demo Error', 'Failed to create demo account');
              }
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>🛡️ Surksha</Title>
            <Paragraph style={styles.subtitle}>
              {isLogin ? 'Welcome back!' : 'Create your safety account'}
            </Paragraph>

            {!isLogin && (
              <>
                <TextInput
                  label="Full Name"
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                  mode="outlined"
                />
                <TextInput
                  label="Phone Number"
                  value={phone}
                  onChangeText={setPhone}
                  style={styles.input}
                  mode="outlined"
                  keyboardType="phone-pad"
                />
              </>
            )}

            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              mode="outlined"
              secureTextEntry
            />

            <Button
              mode="contained"
              onPress={handleSubmit}
              loading={loading}
              disabled={loading}
              style={styles.submitButton}
              contentStyle={styles.buttonContent}
            >
              {isLogin ? 'Login' : 'Register'}
            </Button>

            <Button
              mode="outlined"
              onPress={() => setIsLogin(!isLogin)}
              style={styles.toggleButton}
            >
              {isLogin ? 'Need an account? Register' : 'Have an account? Login'}
            </Button>

            <Button
              mode="contained"
              onPress={handleDemoLogin}
              style={[styles.demoButton]}
              contentStyle={styles.buttonContent}
              buttonColor={colors.success}
            >
              🎯 Try Demo Mode
            </Button>
          </Card.Content>
        </Card>

        <Paragraph style={styles.footer}>
          Your safety is our priority. All data is encrypted and secure.
        </Paragraph>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    padding: spacing.md,
  },
  title: {
    textAlign: 'center',
    fontSize: 28,
    marginBottom: spacing.sm,
    color: colors.primary,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: spacing.lg,
    color: colors.darkGray,
  },
  input: {
    marginBottom: spacing.md,
  },
  submitButton: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  toggleButton: {
    marginBottom: spacing.md,
  },
  demoButton: {
    marginTop: spacing.sm,
  },
  buttonContent: {
    height: 48,
  },
  footer: {
    textAlign: 'center',
    marginTop: spacing.lg,
    color: colors.gray,
    fontSize: 12,
  },
});