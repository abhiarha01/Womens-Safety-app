import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Alert,
  Modal,
  Image,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: screenWidth } = Dimensions.get('window');

const RecordingHistoryScreen = ({ navigation }) => {
  const [recordings, setRecordings] = useState([]);
  const [selectedRecording, setSelectedRecording] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackStatus, setPlaybackStatus] = useState(null);

  useEffect(() => {
    loadRecordings();
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  const loadRecordings = async () => {
    try {
      const savedRecordings = await AsyncStorage.getItem('recordingSessions');
      if (savedRecordings) {
        const parsed = JSON.parse(savedRecordings);
        setRecordings(parsed);
      }
    } catch (error) {
      console.error('Error loading recordings:', error);
      Alert.alert('Error', 'Failed to load recordings');
    }
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatLocation = (location) => {
    if (!location) return 'Location not available';
    return `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
  };

  const playAudio = async (audioUri) => {
    try {
      if (sound) {
        await sound.unloadAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUri },
        { shouldPlay: true }
      );

      setSound(newSound);
      setIsPlaying(true);

      newSound.setOnPlaybackStatusUpdate((status) => {
        setPlaybackStatus(status);
        if (status.didJustFinish) {
          setIsPlaying(false);
        }
      });
    } catch (error) {
      console.error('Error playing audio:', error);
      Alert.alert('Error', 'Failed to play audio');
    }
  };

  const stopAudio = async () => {
    if (sound) {
      await sound.stopAsync();
      setIsPlaying(false);
    }
  };

  const openRecordingDetail = (recording) => {
    setSelectedRecording(recording);
    setShowDetailModal(true);
  };

  const closeDetailModal = () => {
    if (sound) {
      sound.unloadAsync();
      setSound(null);
      setIsPlaying(false);
    }
    setShowDetailModal(false);
    setSelectedRecording(null);
  };

  const deleteRecording = async (recordingId) => {
    Alert.alert(
      'Delete Recording',
      'Are you sure you want to delete this recording? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedRecordings = recordings.filter(r => r.id !== recordingId);
              setRecordings(updatedRecordings);
              await AsyncStorage.setItem('recordingSessions', JSON.stringify(updatedRecordings));
              Alert.alert('✅ Deleted', 'Recording has been deleted');
            } catch (error) {
              console.error('Error deleting recording:', error);
              Alert.alert('Error', 'Failed to delete recording');
            }
          }
        }
      ]
    );
  };

  const renderRecordingItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.recordingItem}
      onPress={() => openRecordingDetail(item)}
    >
      <View style={styles.recordingHeader}>
        <Text style={styles.recordingDate}>{formatDate(item.startTime)}</Text>
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => deleteRecording(item.id)}
        >
          <Text style={styles.deleteIcon}>🗑️</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.recordingInfo}>
        <View style={styles.recordingDetail}>
          <Text style={styles.detailIcon}>⏱️</Text>
          <Text style={styles.detailText}>Duration: {formatDuration(item.duration)}</Text>
        </View>
        
        <View style={styles.recordingDetail}>
          <Text style={styles.detailIcon}>📷</Text>
          <Text style={styles.detailText}>Photos: {item.photos?.length || 0}</Text>
        </View>
        
        <View style={styles.recordingDetail}>
          <Text style={styles.detailIcon}>🔊</Text>
          <Text style={styles.detailText}>Audio: {item.audioUri ? 'Recorded ✓' : 'Not available'}</Text>
        </View>
        
        <View style={styles.recordingDetail}>
          <Text style={styles.detailIcon}>📍</Text>
          <Text style={styles.detailText} numberOfLines={1}>
            {item.startLocation ? formatLocation(item.startLocation) : 'Location not available'}
          </Text>
        </View>
      </View>
      
      <View style={styles.recordingFooter}>
        <Text style={styles.tapToViewText}>Tap to view details</Text>
        <Text style={styles.chevron}>›</Text>
      </View>
    </TouchableOpacity>
  );

  const renderDetailModal = () => {
    if (!selectedRecording) return null;

    return (
      <Modal
        visible={showDetailModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeDetailModal}
      >
        <SafeAreaView style={styles.modalContainer}>
          <StatusBar style="dark" />
          
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Recording Details</Text>
            <TouchableOpacity style={styles.closeButton} onPress={closeDetailModal}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          {/* Recording Info */}
          <View style={styles.modalContent}>
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>📅 Session Information</Text>
              <Text style={styles.infoText}>Start: {formatDate(selectedRecording.startTime)}</Text>
              <Text style={styles.infoText}>End: {formatDate(selectedRecording.endTime)}</Text>
              <Text style={styles.infoText}>Duration: {formatDuration(selectedRecording.duration)}</Text>
            </View>

            {/* Audio Section */}
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>🔊 Audio Recording</Text>
              {selectedRecording.audioUri ? (
                <View style={styles.audioControls}>
                  <TouchableOpacity
                    style={styles.audioButton}
                    onPress={isPlaying ? stopAudio : () => playAudio(selectedRecording.audioUri)}
                  >
                    <Text style={styles.audioButtonIcon}>{isPlaying ? '⏸️' : '▶️'}</Text>
                    <Text style={styles.audioButtonText}>
                      {isPlaying ? 'Stop' : 'Play'} Audio Recording
                    </Text>
                  </TouchableOpacity>
                  {playbackStatus && (
                    <Text style={styles.playbackInfo}>
                      {formatDuration(Math.floor((playbackStatus.positionMillis || 0) / 1000))} / 
                      {formatDuration(Math.floor((playbackStatus.durationMillis || 0) / 1000))}
                    </Text>
                  )}
                  <Text style={styles.audioNote}>Audio recorded during the safety session</Text>
                </View>
              ) : (
                <View style={styles.noAudioContainer}>
                  <Text style={styles.noAudioText}>No audio recording available for this session</Text>
                </View>
              )}
            </View>

            {/* Photos Section */}
            {selectedRecording.photos && selectedRecording.photos.length > 0 && (
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>📷 Photos ({selectedRecording.photos.length})</Text>
                <FlatList
                  data={selectedRecording.photos}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <View style={styles.photoContainer}>
                      <Image source={{ uri: item.uri }} style={styles.photo} />
                      <Text style={styles.photoLabel}>
                        {item.type === 'front' ? 'Front Camera' : 'Back Camera'}
                      </Text>
                      <Text style={styles.photoTime}>
                        {formatDate(item.timestamp)}
                      </Text>
                    </View>
                  )}
                  keyExtractor={(item, index) => `${item.type}-${index}`}
                />
              </View>
            )}

            {/* Location Section */}
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>📍 Location Data</Text>
              <View style={styles.locationContainer}>
                <View style={styles.locationPoint}>
                  <Text style={styles.locationLabel}>Start Point:</Text>
                  <Text style={styles.locationText}>
                    {selectedRecording.startLocation 
                      ? formatLocation(selectedRecording.startLocation)
                      : 'Not available'
                    }
                  </Text>
                  {selectedRecording.startLocation && (
                    <Text style={styles.locationTime}>
                      {formatDate(selectedRecording.startLocation.timestamp)}
                    </Text>
                  )}
                </View>
                
                <View style={styles.locationPoint}>
                  <Text style={styles.locationLabel}>End Point:</Text>
                  <Text style={styles.locationText}>
                    {selectedRecording.endLocation 
                      ? formatLocation(selectedRecording.endLocation)
                      : 'Not available'
                    }
                  </Text>
                  {selectedRecording.endLocation && (
                    <Text style={styles.locationTime}>
                      {formatDate(selectedRecording.endLocation.timestamp)}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Recording History</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        {recordings.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📹</Text>
            <Text style={styles.emptyTitle}>No Recordings Yet</Text>
            <Text style={styles.emptyText}>
              Start recording to see your sessions here. All recordings are saved securely with photos, audio, and location data.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.listTitle}>
              📁 {recordings.length} Recording{recordings.length !== 1 ? 's' : ''}
            </Text>
            <FlatList
              data={recordings}
              renderItem={renderRecordingItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
            />
          </>
        )}
      </View>

      {/* Detail Modal */}
      {renderDetailModal()}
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
    backgroundColor: '#8e24aa',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#ffffff',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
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
    opacity: 0.5,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 16,
  },
  listContainer: {
    paddingBottom: 20,
  },
  recordingItem: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  recordingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recordingDate: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  deleteButton: {
    padding: 4,
  },
  deleteIcon: {
    fontSize: 20,
  },
  recordingInfo: {
    marginBottom: 12,
  },
  recordingDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailIcon: {
    fontSize: 16,
    marginRight: 8,
    width: 20,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  recordingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  tapToViewText: {
    fontSize: 12,
    color: '#8e24aa',
    fontWeight: '500',
  },
  chevron: {
    fontSize: 18,
    color: '#8e24aa',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  infoSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  audioControls: {
    alignItems: 'center',
  },
  audioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8e24aa',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginBottom: 10,
  },
  audioButtonIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  audioButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  playbackInfo: {
    fontSize: 12,
    color: '#666',
  },
  audioNote: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  noAudioContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  noAudioText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  photoContainer: {
    marginRight: 16,
    alignItems: 'center',
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  photoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginTop: 8,
  },
  photoTime: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  locationContainer: {
    gap: 16,
  },
  locationPoint: {
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 8,
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 13,
    color: '#666',
    fontFamily: 'monospace',
  },
  locationTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
});

export default RecordingHistoryScreen;