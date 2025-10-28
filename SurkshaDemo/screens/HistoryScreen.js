import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  SafeAreaView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import HistoryService from '../services/HistoryService';

const HistoryScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('My History');
  const [myHistory, setMyHistory] = useState([]);
  const [friendsHistory, setFriendsHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const history = await HistoryService.getHistory();
      const friends = await HistoryService.getFriendsHistory();
      
      setMyHistory(history);
      setFriendsHistory(friends);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'SOS':
        return '🚨';
      case 'Track me':
        return '📍';
      case 'Recording':
        return '📹';
      default:
        return '📱';
    }
  };

  const getEventColor = (type) => {
    switch (type) {
      case 'SOS':
        return '#ff4757';
      case 'Track me':
        return '#2196F3';
      case 'Recording':
        return '#4CAF50';
      default:
        return '#666';
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const renderHistoryItem = ({ item }) => (
    <TouchableOpacity style={styles.historyItem}>
      <View style={styles.historyItemLeft}>
        <View style={[styles.eventTag, { backgroundColor: getEventColor(item.type) }]}>
          <Text style={styles.eventTagText}>{item.type}</Text>
        </View>
        
        <View style={styles.historyDetails}>
          <Text style={styles.historyTitle}>Triggered on</Text>
          <Text style={styles.historyDate}>{formatDate(item.timestamp)}</Text>
          <Text style={styles.historyDuration}>
            Lasted for {HistoryService.formatDuration(item.duration)}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.chevronContainer}>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderFriendHistoryItem = ({ item }) => (
    <TouchableOpacity style={styles.friendHistoryItem}>
      <View style={styles.friendInfo}>
        <View style={styles.friendAvatar}>
          <Text style={styles.friendAvatarText}>{item.name?.charAt(0) || 'F'}</Text>
        </View>
        
        <View style={styles.friendDetails}>
          <View style={styles.friendHeader}>
            <Text style={styles.friendName}>{item.name || 'Friend'}</Text>
            <View style={[styles.eventTag, { backgroundColor: getEventColor(item.type) }]}>
              <Text style={styles.eventTagText}>{item.type}</Text>
            </View>
          </View>
          
          <Text style={styles.friendDate}>{formatDate(item.timestamp)}</Text>
          <Text style={styles.friendDuration}>
            Lasted for {HistoryService.formatDuration(item.duration)}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.chevronContainer}>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={styles.emptyText}>No history available</Text>
      <Text style={styles.emptySubText}>
        {activeTab === 'My History' 
          ? 'Your SOS and Track me activities will appear here'
          : 'Your friends\' shared activities will appear here'
        }
      </Text>
    </View>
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
        
        <Text style={styles.headerTitle}>History</Text>
        
        <View style={{ width: 40 }} />
      </View>

      {/* Subtitle */}
      <View style={styles.subtitleContainer}>
        <Text style={styles.subtitle}>My SOS and Track me history.</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'My History' && styles.activeTab
          ]}
          onPress={() => setActiveTab('My History')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'My History' && styles.activeTabText
          ]}>
            My History
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "Friend's History" && styles.activeTab
          ]}
          onPress={() => setActiveTab("Friend's History")}
        >
          <Text style={[
            styles.tabText,
            activeTab === "Friend's History" && styles.activeTabText
          ]}>
            Friend's History
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {activeTab === 'My History' ? (
          myHistory.length > 0 ? (
            <FlatList
              data={myHistory}
              renderItem={renderHistoryItem}
              keyExtractor={item => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContainer}
            />
          ) : (
            renderEmptyState()
          )
        ) : (
          friendsHistory.length > 0 ? (
            <FlatList
              data={friendsHistory}
              renderItem={renderFriendHistoryItem}
              keyExtractor={item => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContainer}
            />
          ) : (
            renderEmptyState()
          )
        )}
      </View>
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
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#e91e63',
  },
  tabText: {
    fontSize: 16,
    color: '#999',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#e91e63',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  listContainer: {
    paddingBottom: 20,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  historyItemLeft: {
    flex: 1,
  },
  eventTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  eventTagText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  historyDetails: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  historyDuration: {
    fontSize: 14,
    color: '#999',
  },
  friendHistoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  friendInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  friendAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fce4ec',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  friendAvatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e91e63',
  },
  friendDetails: {
    flex: 1,
  },
  friendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  friendName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginRight: 10,
  },
  friendDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  friendDuration: {
    fontSize: 14,
    color: '#999',
  },
  chevronContainer: {
    padding: 8,
  },
  chevron: {
    fontSize: 20,
    color: '#ccc',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
    opacity: 0.3,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default HistoryScreen;