import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Contacts from 'expo-contacts';

const { width, height } = Dimensions.get('window');

const TrackMeScreen = ({ navigation }) => {
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [selectedDuration, setSelectedDuration] = useState('1hour');
  const [hasContactsPermission, setHasContactsPermission] = useState(false);

  const durationOptions = [
    { id: 'always', label: 'Always', value: 'always' },
    { id: '1hour', label: '1 Hour', value: '1hour' },
    { id: '8hour', label: '8 Hour', value: '8hour' },
  ];

  useEffect(() => {
    requestContactsPermission();
  }, []);

  useEffect(() => {
    if (searchText.trim() === '') {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter(contact =>
        contact.name.toLowerCase().includes(searchText.toLowerCase()) ||
        (contact.phoneNumbers && contact.phoneNumbers.some(phone =>
          phone.number.includes(searchText)
        ))
      );
      setFilteredContacts(filtered);
    }
  }, [searchText, contacts]);

  const requestContactsPermission = async () => {
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status === 'granted') {
        setHasContactsPermission(true);
        loadContacts();
      } else {
        Alert.alert(
          'Contacts Permission Required',
          'Please grant contacts permission to select friends for location sharing.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error requesting contacts permission:', error);
    }
  };

  const loadContacts = async () => {
    try {
      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers],
      });

      // Filter contacts that have phone numbers
      const contactsWithPhones = data.filter(contact => 
        contact.phoneNumbers && contact.phoneNumbers.length > 0
      );

      // Format contacts for our use
      const formattedContacts = contactsWithPhones.map(contact => ({
        id: contact.id,
        name: contact.name || 'Unknown',
        phoneNumbers: contact.phoneNumbers,
        primaryPhone: contact.phoneNumbers[0]?.number || '',
      }));

      setContacts(formattedContacts);
      setFilteredContacts(formattedContacts);
    } catch (error) {
      console.error('Error loading contacts:', error);
      // Add some dummy contacts for testing
      const dummyContacts = [
        { id: '1', name: 'Loki', phoneNumbers: [{ number: '+1234567890' }], primaryPhone: '+1234567890' },
        { id: '2', name: 'Mom', phoneNumbers: [{ number: '+0987654321' }], primaryPhone: '+0987654321' },
        { id: '3', name: 'Dad', phoneNumbers: [{ number: '+1122334455' }], primaryPhone: '+1122334455' },
      ];
      setContacts(dummyContacts);
      setFilteredContacts(dummyContacts);
    }
  };

  const toggleContactSelection = (contact) => {
    setSelectedContacts(prev => {
      const isSelected = prev.find(c => c.id === contact.id);
      if (isSelected) {
        return prev.filter(c => c.id !== contact.id);
      } else {
        return [...prev, contact];
      }
    });
  };

  const handleContinue = async () => {
    if (selectedContacts.length === 0) {
      Alert.alert('Select Contacts', 'Please select at least one contact to share your location with.');
      return;
    }

    try {
      // Save tracking session data
      const trackingSession = {
        id: Date.now().toString(),
        contacts: selectedContacts,
        duration: selectedDuration,
        startTime: new Date().toISOString(),
        isActive: true,
      };

      await AsyncStorage.setItem('currentTrackingSession', JSON.stringify(trackingSession));
      
      // Navigate to active tracking screen
      navigation.navigate('ActiveTracking', { 
        contacts: selectedContacts,
        duration: selectedDuration 
      });
    } catch (error) {
      console.error('Error starting tracking session:', error);
      Alert.alert('Error', 'Failed to start tracking session');
    }
  };

  const renderContact = (contact) => {
    const isSelected = selectedContacts.find(c => c.id === contact.id);
    
    return (
      <TouchableOpacity
        key={contact.id}
        style={styles.contactItem}
        onPress={() => toggleContactSelection(contact)}
      >
        <View style={styles.contactInfo}>
          <View style={styles.contactAvatar}>
            <View style={[styles.avatarCircle, isSelected && styles.selectedAvatar]}>
              {isSelected && <Text style={styles.checkmark}>✓</Text>}
            </View>
          </View>
          <View style={styles.contactDetails}>
            <Text style={styles.contactName}>{contact.name}</Text>
            <Text style={styles.contactPhone}>{contact.primaryPhone}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Select friends & share your live location</Text>
        <Text style={styles.headerSubtitle}>Tap to select</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Type to search"
            placeholderTextColor="#999"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      {/* Contacts List */}
      <View style={styles.contactsSection}>
        <Text style={styles.sectionTitle}>All contacts</Text>
        <ScrollView style={styles.contactsList} showsVerticalScrollIndicator={false}>
          {filteredContacts.map(contact => renderContact(contact))}
        </ScrollView>
      </View>

      {/* Duration Selection */}
      <View style={styles.durationSection}>
        <Text style={styles.durationTitle}>Live location duration</Text>
        <View style={styles.durationOptions}>
          {durationOptions.map(option => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.durationOption,
                selectedDuration === option.value && styles.selectedDuration
              ]}
              onPress={() => setSelectedDuration(option.value)}
            >
              <View style={[
                styles.radioButton,
                selectedDuration === option.value && styles.selectedRadio
              ]}>
                {selectedDuration === option.value && <View style={styles.radioInner} />}
              </View>
              <Text style={[
                styles.durationLabel,
                selectedDuration === option.value && styles.selectedDurationLabel
              ]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Continue Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[styles.continueButton, selectedContacts.length === 0 && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={selectedContacts.length === 0}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  searchContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 12,
    color: '#666',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  contactsSection: {
    flex: 1,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
  },
  contactsList: {
    flex: 1,
  },
  contactItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactAvatar: {
    marginRight: 16,
  },
  avatarCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e91e63',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedAvatar: {
    backgroundColor: '#4caf50',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  contactDetails: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  contactPhone: {
    fontSize: 14,
    color: '#666',
  },
  durationSection: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  durationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  durationOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  durationOption: {
    alignItems: 'center',
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  selectedRadio: {
    borderColor: '#e91e63',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e91e63',
  },
  durationLabel: {
    fontSize: 14,
    color: '#666',
  },
  selectedDurationLabel: {
    color: '#e91e63',
    fontWeight: '600',
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 34,
    backgroundColor: '#ffffff',
  },
  continueButton: {
    backgroundColor: '#6b2c91',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: '#ccc',
  },
  continueButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default TrackMeScreen;