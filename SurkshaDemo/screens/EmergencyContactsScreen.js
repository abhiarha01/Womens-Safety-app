import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Modal, TextInput, Alert, SafeAreaView, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import EmergencyContactsService from '../services/EmergencyContactsService';

const EmergencyContactsScreen = ({ navigation }) => {
  const [contacts, setContacts] = useState([]);
  const [showEditor, setShowEditor] = useState(false);
  const [editing, setEditing] = useState(null); // {id?, name, phone}
  const [deviceCandidates, setDeviceCandidates] = useState([]);
  const [showImport, setShowImport] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const list = await EmergencyContactsService.getAll();
    setContacts(list);
  };

  const openAdd = () => {
    setEditing({ id: null, name: '', phone: '' });
    setShowEditor(true);
  };

  const openEdit = (item) => {
    setEditing({ id: item.id, name: item.name, phone: item.phone });
    setShowEditor(true);
  };

  const saveEdit = async () => {
    try {
      if (!editing.name.trim() || !editing.phone.trim()) {
        Alert.alert('Missing info', 'Please provide both name and phone number');
        return;
      }
      if (editing.id) {
        await EmergencyContactsService.update(editing.id, { name: editing.name.trim(), phone: editing.phone.trim() });
      } else {
        await EmergencyContactsService.add({ name: editing.name.trim(), phone: editing.phone.trim() });
      }
      setShowEditor(false);
      await load();
    } catch (e) {
      console.error('Failed to save contact:', e);
      Alert.alert('Error', 'Could not save contact');
    }
  };

  const remove = async (id) => {
    await EmergencyContactsService.remove(id);
    await load();
  };

  const importFromDevice = async () => {
    try {
      const { granted, imported } = await EmergencyContactsService.importFromDevice();
      if (!granted) {
        Alert.alert('Permission required', 'Contacts permission is needed to import from device phonebook.');
        return;
      }
      setDeviceCandidates(imported);
      setShowImport(true);
    } catch (e) {
      console.error('Import failed:', e);
      Alert.alert('Error', 'Failed to read device contacts');
    }
  };

  const addFromCandidate = async (c) => {
    await EmergencyContactsService.add(c);
    await load();
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemRow}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPhone}>{item.phone}</Text>
      </View>
      <View style={styles.itemActions}>
        <TouchableOpacity style={styles.editBtn} onPress={() => openEdit(item)}>
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => remove(item.id)}>
          <Text style={styles.actionText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Emergency Contacts</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.body}>
        <Text style={styles.subtitle}>These contacts will get your SOS alerts via SMS.</Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.primaryBtn} onPress={openAdd}>
            <Text style={styles.primaryBtnText}>Add Manually</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.primaryBtn, styles.secondaryBtn]} onPress={importFromDevice}>
            <Text style={styles.primaryBtnText}>Import from Contacts</Text>
          </TouchableOpacity>
        </View>

        {contacts.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No emergency contacts yet.</Text>
            <Text style={styles.emptySub}>Add at least one contact to enable SOS alerts.</Text>
          </View>
        ) : (
          <FlatList
            data={contacts}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
          />
        )}
      </View>

      {/* Editor Modal */}
      <Modal visible={showEditor} animationType="slide" transparent onRequestClose={() => setShowEditor(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editing?.id ? 'Edit Contact' : 'Add Contact'}</Text>
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={editing?.name}
              onChangeText={(t) => setEditing({ ...editing, name: t })}
            />
            <TextInput
              style={styles.input}
              placeholder="Phone (+91xxxxxxxxxx)"
              keyboardType="phone-pad"
              value={editing?.phone}
              onChangeText={(t) => setEditing({ ...editing, phone: t })}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.primaryBtn, styles.cancelBtn]} onPress={() => setShowEditor(false)}>
                <Text style={styles.primaryBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.primaryBtn} onPress={saveEdit}>
                <Text style={styles.primaryBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Import Modal */}
      <Modal visible={showImport} animationType="slide" transparent onRequestClose={() => setShowImport(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { maxHeight: '70%' }] }>
            <Text style={styles.modalTitle}>Import from Phone Contacts</Text>
            <ScrollView style={{ width: '100%' }}>
              {deviceCandidates.map(c => (
                <View key={c.id} style={styles.candidateRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{c.name}</Text>
                    <Text style={styles.itemPhone}>{c.phone}</Text>
                  </View>
                  <TouchableOpacity style={styles.primaryBtn} onPress={async () => { await addFromCandidate(c); }}>
                    <Text style={styles.primaryBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.primaryBtn, styles.cancelBtn]} onPress={() => setShowImport(false)}>
                <Text style={styles.primaryBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderColor: '#eee'
  },
  backText: { fontSize: 22 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  body: { flex: 1, padding: 16 },
  subtitle: { color: '#666', marginBottom: 12 },
  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  primaryBtn: { backgroundColor: '#8e24aa', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 },
  secondaryBtn: { backgroundColor: '#6a1b9a' },
  cancelBtn: { backgroundColor: '#9e9e9e' },
  primaryBtnText: { color: '#fff', fontWeight: '600' },
  empty: { alignItems: 'center', padding: 30 },
  emptyText: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  emptySub: { color: '#777' },
  list: { paddingBottom: 40 },
  itemRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#fafafa', padding: 12, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#eee'
  },
  itemInfo: { flex: 1, paddingRight: 8 },
  itemName: { fontSize: 16, fontWeight: '600', color: '#333' },
  itemPhone: { color: '#666', marginTop: 2 },
  itemActions: { flexDirection: 'row', gap: 8 },
  editBtn: { backgroundColor: '#4caf50', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 6 },
  deleteBtn: { backgroundColor: '#f44336', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 6 },
  actionText: { color: '#fff', fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  modalCard: { width: '100%', backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 6 },
  candidateRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#f8f8f8', padding: 10, borderRadius: 8, marginBottom: 8
  },
});

export default EmergencyContactsScreen;
