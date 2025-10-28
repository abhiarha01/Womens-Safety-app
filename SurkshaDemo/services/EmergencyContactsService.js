import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Contacts from 'expo-contacts';

const STORAGE_KEY = 'emergencyContacts';

function normalizePhone(number) {
  if (!number) return '';
  return number.replace(/\s|-/g, '');
}

class EmergencyContactsService {
  async getAll() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      console.error('Failed to load emergency contacts:', e);
      return [];
    }
  }

  async saveAll(list) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  async add(contact) {
    const list = await this.getAll();
    const item = {
      id: contact.id || `ec_${Date.now()}`,
      name: contact.name?.trim() || 'Contact',
      phone: normalizePhone(contact.phone),
    };
    // Prevent duplicates by phone
    const exists = list.some(c => normalizePhone(c.phone) === item.phone);
    const next = exists ? list : [item, ...list];
    await this.saveAll(next);
    return item;
  }

  async update(id, updates) {
    const list = await this.getAll();
    const next = list.map(c => (c.id === id ? { ...c, ...updates, phone: normalizePhone(updates.phone || c.phone) } : c));
    await this.saveAll(next);
    return next.find(c => c.id === id);
  }

  async remove(id) {
    const list = await this.getAll();
    const next = list.filter(c => c.id !== id);
    await this.saveAll(next);
    return true;
  }

  async importFromDevice() {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status !== 'granted') {
      return { granted: false, imported: [] };
    }
    const { data } = await Contacts.getContactsAsync({ fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers] });
    const candidates = (data || [])
      .filter(c => c.phoneNumbers && c.phoneNumbers.length)
      .map(c => ({ id: `dev_${c.id}`, name: c.name || 'Unknown', phone: normalizePhone(c.phoneNumbers[0]?.number || '') }))
      .filter(c => c.phone);

    // Do not auto-save; return list to let UI pick which to add
    return { granted: true, imported: candidates };
  }
}

export default new EmergencyContactsService();
