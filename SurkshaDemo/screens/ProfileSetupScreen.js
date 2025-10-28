import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Modal
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { auth, db } from '../firebaseConfig';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ProfileSetupScreen = ({ navigation, route }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [location, setLocation] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showAgeModal, setShowAgeModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  
  const { phoneNumber, pin } = route.params;

  const ageGroups = ['18-25', '26-35', '36-45', '46-55', '56+'];
  const locations = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Other'];

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera roll permissions');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled) {
        setProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }

    if (!ageGroup) {
      Alert.alert('Error', 'Please select your age group');
      return;
    }

    if (!location) {
      Alert.alert('Error', 'Please select your location');
      return;
    }

    setLoading(true);
    
    try {
      // Create user profile data
      const userProfile = {
        phoneNumber,
        name: name.trim(),
        email: email.trim(),
        ageGroup,
        location,
        profileImage: profileImage || null,
        pin, // In production, this should be hashed
        createdAt: new Date().toISOString(),
        isActive: true
      };

      // Save to Firestore
      const userDoc = doc(db, 'users', phoneNumber);
      await setDoc(userDoc, userProfile);

      // Save to AsyncStorage for offline access
      await AsyncStorage.setItem('currentUser', JSON.stringify(userProfile));
      await AsyncStorage.removeItem('tempUserData');

      Alert.alert(
        'Profile Created Successfully!',
        'Welcome to Surksha. Your safety profile has been created.',
        [
          {
            text: 'Continue',
            onPress: () => navigation.navigate('Home')
          }
        ]
      );

    } catch (error) {
      console.error('Profile creation error:', error);
      Alert.alert('Error', 'Failed to create profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const AgeGroupModal = () => (
    <Modal visible={showAgeModal} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Age Group</Text>
          {ageGroups.map((age) => (
            <TouchableOpacity
              key={age}
              style={styles.modalOption}
              onPress={() => {
                setAgeGroup(age);
                setShowAgeModal(false);
              }}
            >
              <Text style={styles.modalOptionText}>{age}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.modalCancel}
            onPress={() => setShowAgeModal(false)}
          >
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const LocationModal = () => (
    <Modal visible={showLocationModal} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Location</Text>
          <ScrollView style={{ maxHeight: 300 }}>
            {locations.map((loc) => (
              <TouchableOpacity
                key={loc}
                style={styles.modalOption}
                onPress={() => {
                  setLocation(loc);
                  setShowLocationModal(false);
                }}
              >
                <Text style={styles.modalOptionText}>{loc}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity
            style={styles.modalCancel}
            onPress={() => setShowLocationModal(false)}
          >
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Picture */}
        <View style={styles.profileImageContainer}>
          <View style={styles.profileImageCircle}>
            {profileImage ? (
              <Text style={styles.profileImagePreview}>📷</Text>
            ) : (
              <View style={styles.defaultProfileImage}>
                <View style={styles.profileIcon} />
              </View>
            )}
          </View>
          <TouchableOpacity style={styles.cameraButton} onPress={pickImage}>
            <Text style={styles.cameraIcon}>📷</Text>
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <View style={styles.formContainer}>
          {/* Name Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Name</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                placeholderTextColor="#999"
              />
              <TouchableOpacity>
                <Text style={styles.editIcon}>✏️</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Mobile Number Field (Read-only) */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Mobile No.</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.readOnlyText}>{phoneNumber}</Text>
            </View>
          </View>

          {/* Email Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Email ID</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email ID"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TouchableOpacity>
                <Text style={styles.editIcon}>✏️</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Age Group Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Age Group</Text>
            <TouchableOpacity 
              style={styles.inputContainer}
              onPress={() => setShowAgeModal(true)}
            >
              <Text style={[styles.textInput, !ageGroup && styles.placeholder]}>
                {ageGroup || 'Select your age group'}
              </Text>
              <TouchableOpacity onPress={() => setShowAgeModal(true)}>
                <Text style={styles.editIcon}>✏️</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </View>

          {/* Location Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Location</Text>
            <TouchableOpacity 
              style={styles.inputContainer}
              onPress={() => setShowLocationModal(true)}
            >
              <Text style={[styles.textInput, !location && styles.placeholder]}>
                {location || 'Select your location'}
              </Text>
              <TouchableOpacity onPress={() => setShowLocationModal(true)}>
                <Text style={styles.editIcon}>✏️</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity 
          style={[styles.saveButton, loading && styles.disabledButton]}
          onPress={handleSaveProfile}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.saveButtonText}>Save Profile</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <AgeGroupModal />
      <LocationModal />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#8e24aa',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backButton: {
    fontSize: 24,
    color: '#ffffff',
    width: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
  },
  content: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  profileImageContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#f8f8f8',
  },
  profileImageCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e1bee7',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  defaultProfileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
    backgroundColor: '#e1bee7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIcon: {
    width: 60,
    height: 60,
    backgroundColor: '#ce93d8',
    borderRadius: 30,
  },
  profileImagePreview: {
    fontSize: 40,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 32,
    right: '35%',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  cameraIcon: {
    fontSize: 16,
  },
  formContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  fieldContainer: {
    marginBottom: 24,
  },
  fieldLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingVertical: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  readOnlyText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  placeholder: {
    color: '#999',
  },
  editIcon: {
    fontSize: 16,
    color: '#8e24aa',
  },
  saveButton: {
    backgroundColor: '#4caf50',
    marginHorizontal: 24,
    marginVertical: 32,
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 24,
    minWidth: 280,
    maxWidth: '90%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  modalCancel: {
    marginTop: 16,
    paddingVertical: 12,
  },
  modalCancelText: {
    fontSize: 16,
    color: '#8e24aa',
    textAlign: 'center',
    fontWeight: '600',
  },
});

export default ProfileSetupScreen;