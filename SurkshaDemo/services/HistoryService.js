import AsyncStorage from '@react-native-async-storage/async-storage';

class HistoryService {
  constructor() {
    this.HISTORY_KEY = 'appHistory';
  }

  async addSOSEvent(sosData) {
    try {
      const history = await this.getHistory();
      
      const sosEvent = {
        id: `sos_${Date.now()}`,
        type: 'SOS',
        timestamp: new Date().toISOString(),
        duration: sosData.duration || 0,
        location: sosData.location || null,
        contacts: sosData.contacts || [],
        otp: sosData.otp || null,
        audioUri: sosData.audioUri || null,
        status: 'completed', // completed, cancelled, or active
        ...sosData
      };

      history.unshift(sosEvent); // Add to beginning of array
      await AsyncStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
      
      return sosEvent;
    } catch (error) {
      console.error('Failed to add SOS event to history:', error);
      throw error;
    }
  }

  async addTrackMeEvent(trackingData) {
    try {
      const history = await this.getHistory();
      
      const trackEvent = {
        id: `track_${Date.now()}`,
        type: 'Track me',
        timestamp: new Date().toISOString(),
        duration: trackingData.duration || 0,
        contacts: trackingData.contacts || [],
        startLocation: trackingData.startLocation || null,
        endLocation: trackingData.endLocation || null,
        status: 'completed',
        ...trackingData
      };

      history.unshift(trackEvent);
      await AsyncStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
      
      return trackEvent;
    } catch (error) {
      console.error('Failed to add Track Me event to history:', error);
      throw error;
    }
  }

  async addRecordingEvent(recordingData) {
    try {
      const history = await this.getHistory();
      
      const recordEvent = {
        id: `record_${Date.now()}`,
        type: 'Recording',
        timestamp: new Date().toISOString(),
        duration: recordingData.duration || 0,
        audioUri: recordingData.audioUri || null,
        photos: recordingData.photos || [],
        startLocation: recordingData.startLocation || null,
        endLocation: recordingData.endLocation || null,
        status: 'completed',
        ...recordingData
      };

      history.unshift(recordEvent);
      await AsyncStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
      
      return recordEvent;
    } catch (error) {
      console.error('Failed to add Recording event to history:', error);
      throw error;
    }
  }

  async getHistory() {
    try {
      const historyData = await AsyncStorage.getItem(this.HISTORY_KEY);
      let history = historyData ? JSON.parse(historyData) : [];
      
      // Add demo data if no history exists
      if (history.length === 0) {
        history = this.getDemoHistory();
        await AsyncStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
      }
      
      return history;
    } catch (error) {
      console.error('Failed to get history:', error);
      return this.getDemoHistory();
    }
  }

  getDemoHistory() {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const dayBefore = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    
    return [
      {
        id: 'sos_demo_1',
        type: 'SOS',
        timestamp: new Date(now.getTime() - 30 * 60 * 1000).toISOString(), // 30 mins ago
        duration: 17,
        location: { latitude: 12.9716, longitude: 77.5946 },
        contacts: [{ name: 'Mom', phone: '+919876543210' }],
        status: 'completed'
      },
      {
        id: 'sos_demo_2',
        type: 'SOS',
        timestamp: yesterday.toISOString(),
        duration: 28,
        location: { latitude: 12.9716, longitude: 77.5946 },
        contacts: [{ name: 'Dad', phone: '+919876543211' }],
        status: 'completed'
      },
      {
        id: 'track_demo_1',
        type: 'Track me',
        timestamp: yesterday.toISOString(),
        duration: 15,
        contacts: [{ name: 'Friend', phone: '+919876543212' }],
        status: 'completed'
      },
      {
        id: 'track_demo_2',
        type: 'Track me',
        timestamp: dayBefore.toISOString(),
        duration: 2,
        contacts: [{ name: 'Sister', phone: '+919876543213' }],
        status: 'completed'
      },
      {
        id: 'track_demo_3',
        type: 'Track me',
        timestamp: dayBefore.toISOString(),
        duration: 36,
        contacts: [{ name: 'Brother', phone: '+919876543214' }],
        status: 'completed'
      },
      {
        id: 'sos_demo_3',
        type: 'SOS',
        timestamp: new Date(dayBefore.getTime() - 2 * 60 * 60 * 1000).toISOString(), // 2 days ago
        duration: 23,
        location: { latitude: 12.9716, longitude: 77.5946 },
        contacts: [{ name: 'Emergency', phone: '+919876543215' }],
        status: 'completed'
      },
      {
        id: 'sos_demo_4',
        type: 'SOS',
        timestamp: new Date(dayBefore.getTime() - 3 * 60 * 60 * 1000).toISOString(), // 2 days ago
        duration: 35,
        location: { latitude: 12.9716, longitude: 77.5946 },
        contacts: [{ name: 'Mom', phone: '+919876543210' }],
        status: 'completed'
      }
    ];
  }

  async getSOSHistory() {
    try {
      const history = await this.getHistory();
      return history.filter(event => event.type === 'SOS');
    } catch (error) {
      console.error('Failed to get SOS history:', error);
      return [];
    }
  }

  async getTrackMeHistory() {
    try {
      const history = await this.getHistory();
      return history.filter(event => event.type === 'Track me');
    } catch (error) {
      console.error('Failed to get Track Me history:', error);
      return [];
    }
  }

  async getFriendsHistory() {
    try {
      // This would contain history of friends who have shared their location with the user
      const friendsHistory = await AsyncStorage.getItem('friendsHistory');
      let friends = friendsHistory ? JSON.parse(friendsHistory) : [];
      
      // Add demo data if no friends history exists
      if (friends.length === 0) {
        friends = this.getDemoFriendsHistory();
        await AsyncStorage.setItem('friendsHistory', JSON.stringify(friends));
      }
      
      return friends;
    } catch (error) {
      console.error('Failed to get friends history:', error);
      return this.getDemoFriendsHistory();
    }
  }

  getDemoFriendsHistory() {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    return [
      {
        id: 'friend_demo_1',
        name: 'Loki',
        type: 'Track me',
        timestamp: yesterday.toISOString(),
        duration: 18,
        status: 'completed'
      }
    ];
  }

  async addFriendEvent(friendData) {
    try {
      const friendsHistory = await this.getFriendsHistory();
      
      const friendEvent = {
        id: `friend_${Date.now()}`,
        name: friendData.name || 'Friend',
        type: friendData.type || 'Track me', // 'Track me' or 'SOS'
        timestamp: new Date().toISOString(),
        duration: friendData.duration || 0,
        status: 'completed',
        ...friendData
      };

      friendsHistory.unshift(friendEvent);
      await AsyncStorage.setItem('friendsHistory', JSON.stringify(friendsHistory));
      
      return friendEvent;
    } catch (error) {
      console.error('Failed to add friend event:', error);
      throw error;
    }
  }

  async deleteEvent(eventId) {
    try {
      const history = await this.getHistory();
      const updatedHistory = history.filter(event => event.id !== eventId);
      await AsyncStorage.setItem(this.HISTORY_KEY, JSON.stringify(updatedHistory));
      return true;
    } catch (error) {
      console.error('Failed to delete event:', error);
      return false;
    }
  }

  async clearHistory() {
    try {
      await AsyncStorage.removeItem(this.HISTORY_KEY);
      return true;
    } catch (error) {
      console.error('Failed to clear history:', error);
      return false;
    }
  }

  formatDuration(seconds) {
    if (seconds < 60) return `${seconds} secs`;
    const mins = Math.floor(seconds / 60);
    const remainingSecs = seconds % 60;
    return remainingSecs > 0 ? `${mins}m ${remainingSecs}s` : `${mins}m`;
  }

  formatDate(timestamp) {
    const date = new Date(timestamp);
    const today = new Date();
    const diffTime = today - date;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'long' });
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: diffDays > 365 ? 'numeric' : undefined
      });
    }
  }
}

export default new HistoryService();