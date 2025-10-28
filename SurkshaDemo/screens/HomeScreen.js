import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HomeScreen = ({ navigation }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('currentUser');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('currentUser');
              navigation.replace('PhoneSignUp');
            } catch (error) {
              console.error('Logout error:', error);
            }
          }
        }
      ]
    );
  };

  const showFeatureAlert = (feature) => {
    Alert.alert(
      'Demo Mode',
      `${feature} feature is in demo mode. In the full version, this would ${feature.toLowerCase()}.`
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoEmoji}>🛡️</Text>
          <Text style={styles.logoText}>Stree Raksha</Text>
        </View>
        
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.notificationButton}>
            <Text style={styles.notificationIcon}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.menuIcon}>☰</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Welcome Message */}
      <View style={styles.welcomeContainer}>
        <Text style={styles.welcomeText}>
          Welcome, {user?.name || 'User'}! 👋
        </Text>
        <Text style={styles.subText}>Your safety is our priority</Text>
      </View>

      {/* Feature Buttons */}
      <View style={styles.featuresContainer}>
        <TouchableOpacity 
          style={styles.featureButton}
          onPress={() => showFeatureAlert('Track Me')}
        >
          <Text style={styles.featureIcon}>📍</Text>
          <Text style={styles.featureText}>Track Me</Text>
          <Text style={styles.featureSubText}>Share live location</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.featureButton}
          onPress={() => showFeatureAlert('Record')}
        >
          <Text style={styles.featureIcon}>📹</Text>
          <Text style={styles.featureText}>Record</Text>
          <Text style={styles.featureSubText}>Background recording</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.featureButton, styles.sosButton]}
          onPress={() => showFeatureAlert('SOS Emergency')}
        >
          <Text style={styles.sosIcon}>🚨</Text>
          <Text style={styles.sosText}>SOS</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.featureButton}
          onPress={() => showFeatureAlert('Fake Call')}
        >
          <Text style={styles.featureIcon}>📞</Text>
          <Text style={styles.featureText}>Fake Call</Text>
          <Text style={styles.featureSubText}>Emergency escape</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.featureButton}
          onPress={() => showFeatureAlert('Help')}
        >
          <Text style={styles.featureIcon}>🆘</Text>
          <Text style={styles.featureText}>Help</Text>
          <Text style={styles.featureSubText}>Safety resources</Text>
        </TouchableOpacity>
      </View>

      {/* User Info */}
      <View style={styles.userInfo}>
        <Text style={styles.userInfoText}>
          📱 {user?.phoneNumber} | 📧 {user?.email}
        </Text>
        <Text style={styles.userInfoText}>
          📍 {user?.location} | 👤 {user?.ageGroup}
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#8e24aa',
    paddingHorizontal: 16,
    paddingVertical: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1,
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
    color: '#ffffff',
  },
  menuIcon: {
    fontSize: 20,
    color: '#ffffff',
  },
  welcomeContainer: {
    padding: 24,
    backgroundColor: '#ffffff',
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subText: {
    fontSize: 16,
    color: '#666',
  },
  featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  featureButton: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    width: '45%',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sosButton: {
    backgroundColor: '#f44336',
    width: '45%',
  },
  featureIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  featureSubText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  sosIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  sosText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  userInfo: {
    backgroundColor: '#ffffff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    marginTop: 'auto',
  },
  userInfoText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
});

export default HomeScreen;