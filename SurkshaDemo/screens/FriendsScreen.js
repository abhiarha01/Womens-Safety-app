import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const FriendsScreen = ({ navigation, route }) => {
  const [activeTab, setActiveTab] = useState('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);
  const [newFriendPhone, setNewFriendPhone] = useState('');

  // Mock data for friends
  const [friends] = useState([
    {
      id: '1',
      name: 'Loki',
      phone: '7019702282',
      avatar: '👤',
      isSosContact: true,
    },
  ]);

  // Mock data for requests
  const [receivedRequests] = useState([
    {
      id: '1',
      name: 'Sarah',
      phone: '9876543210',
      avatar: '👤',
    },
    {
      id: '2', 
      name: 'Mike',
      phone: '8765432109',
      avatar: '👤',
    },
  ]);

  const [sentRequests] = useState([
    {
      id: '1',
      name: 'Emma',
      phone: '7654321098',
      avatar: '👤',
    },
  ]);

  const handleAddFriend = () => {
    if (!newFriendPhone.trim()) {
      Alert.alert('Error', 'Please enter a phone number');
      return;
    }
    
    if (newFriendPhone.length !== 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number');
      return;
    }

    Alert.alert(
      '📱 Friend Request Sent',
      `Friend request sent to +91${newFriendPhone}`,
      [
        {
          text: 'OK',
          onPress: () => {
            setShowAddFriendModal(false);
            setNewFriendPhone('');
          }
        }
      ]
    );
  };

  const handleAcceptRequest = (friend) => {
    Alert.alert(
      '✅ Request Accepted',
      `${friend.name} has been added to your friends list!`
    );
  };

  const handleDeclineRequest = (friend) => {
    Alert.alert(
      'Decline Request',
      `Are you sure you want to decline ${friend.name}'s friend request?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Decline',
          style: 'destructive',
          onPress: () => {
            Alert.alert('❌ Request Declined', `${friend.name}'s request has been declined.`);
          }
        }
      ]
    );
  };

  const handleCancelRequest = (friend) => {
    Alert.alert(
      'Cancel Request',
      `Are you sure you want to cancel your request to ${friend.name}?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Cancel Request',
          style: 'destructive',
          onPress: () => {
            Alert.alert('🚫 Request Canceled', `Request to ${friend.name} has been canceled.`);
          }
        }
      ]
    );
  };

  const handleFriendOptions = (friend) => {
    Alert.alert(
      friend.name,
      'Choose an option:',
      [
        { text: 'View Profile', onPress: () => Alert.alert('👤 Profile', `Viewing ${friend.name}'s profile`) },
        { 
          text: friend.isSosContact ? 'Remove from SOS Contacts' : 'Add to SOS Contacts', 
          onPress: () => {
            const action = friend.isSosContact ? 'removed from' : 'added to';
            Alert.alert('🚨 SOS Contacts', `${friend.name} has been ${action} SOS contacts`);
          }
        },
        { text: 'Block Friend', style: 'destructive', onPress: () => Alert.alert('🚫 Blocked', `${friend.name} has been blocked`) },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const renderMyFriends = () => (
    <ScrollView style={styles.tabContent}>
      {friends.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>👥</Text>
          <Text style={styles.emptyText}>No friends added yet</Text>
          <Text style={styles.emptySubText}>Add friends to share your location and stay safe together</Text>
        </View>
      ) : (
        friends.map((friend) => (
          <View key={friend.id} style={styles.friendItem}>
            <View style={styles.friendAvatar}>
              <Text style={styles.friendAvatarText}>{friend.avatar}</Text>
            </View>
            <View style={styles.friendInfo}>
              <Text style={styles.friendName}>{friend.name}</Text>
              <Text style={styles.friendPhone}>{friend.phone}</Text>
              {friend.isSosContact && (
                <View style={styles.sosContactBadge}>
                  <Text style={styles.sosContactText}>SOS Contact</Text>
                </View>
              )}
            </View>
            <TouchableOpacity 
              style={styles.friendOptionsButton}
              onPress={() => handleFriendOptions(friend)}
            >
              <Text style={styles.friendOptionsIcon}>⋯</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );

  const renderRequests = () => (
    <ScrollView style={styles.tabContent}>
      {/* Received Requests Section */}
      <View style={styles.requestSection}>
        <Text style={styles.requestSectionTitle}>Received Requests</Text>
        {receivedRequests.length === 0 ? (
          <Text style={styles.noRequestsText}>No received requests</Text>
        ) : (
          receivedRequests.map((request) => (
            <View key={request.id} style={styles.requestItem}>
              <View style={styles.friendAvatar}>
                <Text style={styles.friendAvatarText}>{request.avatar}</Text>
              </View>
              <View style={styles.friendInfo}>
                <Text style={styles.friendName}>{request.name}</Text>
                <Text style={styles.friendPhone}>{request.phone}</Text>
              </View>
              <View style={styles.requestActions}>
                <TouchableOpacity 
                  style={styles.acceptButton}
                  onPress={() => handleAcceptRequest(request)}
                >
                  <Text style={styles.acceptButtonText}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.declineButton}
                  onPress={() => handleDeclineRequest(request)}
                >
                  <Text style={styles.declineButtonText}>Decline</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Sent Requests Section */}
      <View style={styles.requestSection}>
        <Text style={styles.requestSectionTitle}>Sent Requests</Text>
        {sentRequests.length === 0 ? (
          <Text style={styles.noRequestsText}>No sent requests</Text>
        ) : (
          sentRequests.map((request) => (
            <View key={request.id} style={styles.requestItem}>
              <View style={styles.friendAvatar}>
                <Text style={styles.friendAvatarText}>{request.avatar}</Text>
              </View>
              <View style={styles.friendInfo}>
                <Text style={styles.friendName}>{request.name}</Text>
                <Text style={styles.friendPhone}>{request.phone}</Text>
                <Text style={styles.pendingText}>Request pending...</Text>
              </View>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => handleCancelRequest(request)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );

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
        <Text style={styles.headerTitle}>Friends</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Subtitle */}
      <View style={styles.subtitleContainer}>
        <Text style={styles.subtitle}>
          Onboard friends and make them your SOS contact.
        </Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'friends' && styles.activeTab]}
          onPress={() => setActiveTab('friends')}
        >
          <Text style={[styles.tabText, activeTab === 'friends' && styles.activeTabText]}>
            My Friends
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'requests' && styles.activeTab]}
          onPress={() => setActiveTab('requests')}
        >
          <Text style={[styles.tabText, activeTab === 'requests' && styles.activeTabText]}>
            Requests
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Type to search"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity style={styles.infoButton}>
          <Text style={styles.infoIcon}>ⓘ</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'friends' ? renderMyFriends() : renderRequests()}

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setShowAddFriendModal(true)}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* Add Friend Modal */}
      <Modal
        visible={showAddFriendModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAddFriendModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Friend</Text>
              <TouchableOpacity 
                style={styles.modalCloseButton}
                onPress={() => setShowAddFriendModal(false)}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalContent}>
              <Text style={styles.modalLabel}>Enter phone number</Text>
              <View style={styles.phoneInputContainer}>
                <Text style={styles.countryCode}>+91</Text>
                <TextInput
                  style={styles.phoneInput}
                  placeholder="Enter phone number"
                  value={newFriendPhone}
                  onChangeText={setNewFriendPhone}
                  keyboardType="numeric"
                  maxLength={10}
                />
              </View>
              <TouchableOpacity 
                style={styles.sendRequestButton}
                onPress={handleAddFriend}
              >
                <Text style={styles.sendRequestButtonText}>Send Request</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  subtitleContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#e91e63',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
  },
  activeTabText: {
    color: '#e91e63',
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
    color: '#666',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  infoButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoIcon: {
    fontSize: 16,
    color: '#666',
  },
  tabContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  friendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  friendAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e1bee7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  friendAvatarText: {
    fontSize: 20,
    color: '#8e24aa',
  },
  friendInfo: {
    flex: 1,
  },
  friendName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  friendPhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  sosContactBadge: {
    backgroundColor: '#ffebee',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  sosContactText: {
    fontSize: 12,
    color: '#e91e63',
    fontWeight: '500',
  },
  friendOptionsButton: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  friendOptionsIcon: {
    fontSize: 20,
    color: '#666',
    transform: [{ rotate: '90deg' }],
  },
  requestSection: {
    marginTop: 16,
  },
  requestSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  noRequestsText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingVertical: 20,
    fontStyle: 'italic',
  },
  requestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  requestActions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  acceptButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  declineButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  declineButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#ff9800',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  cancelButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  pendingText: {
    fontSize: 12,
    color: '#ff9800',
    fontStyle: 'italic',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#e1bee7',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabIcon: {
    fontSize: 24,
    color: '#8e24aa',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    margin: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCloseButton: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 18,
    color: '#666',
  },
  modalContent: {
    padding: 20,
  },
  modalLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  countryCode: {
    fontSize: 16,
    color: '#333',
    marginRight: 8,
    paddingVertical: 12,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 12,
  },
  sendRequestButton: {
    backgroundColor: '#8e24aa',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  sendRequestButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default FriendsScreen;