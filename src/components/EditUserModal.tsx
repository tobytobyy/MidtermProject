import {
  Modal,
  Platform,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import UserService, { User } from '../apis/userService';
import { useEffect, useState } from 'react';

interface Props {
  visible: boolean;
  user: User | null;
  onClose: () => void;
  onUpdated: (u: User) => void;
}

export default function EditUserModal({
  visible,
  user,
  onClose,
  onUpdated,
}: Props) {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setEmail(user.email);
      setUsername(user.username);
    } else {
      setEmail('');
      setUsername('');
    }
  }, [user]);

  const onSave = async () => {
    if (!user) return;
    if (!email.trim() || !username.trim()) {
      Alert.alert('Validation', 'Email và Username không được trống.');
      return;
    }
    setSaving(true);
    try {
      const updated = await UserService.updateUser(user._id, {
        email: email.trim(),
        username: username.trim(),
      });
      onUpdated(updated);
      onClose();
    } catch (err: any) {
      Alert.alert(
        'Update failed',
        err?.response?.data?.message || err?.message || '',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalBackdrop}>
        <View style={styles.sheet}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <Text style={styles.sheetTitle}>Edit User</Text>

            <Ionicons
              name="close-circle"
              size={24}
              color="#333"
              style={{ alignSelf: 'flex-end', margin: 8 }}
              onPress={onClose}
            />
          </View>

          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>User ID</Text>
            <Text style={styles.readonlyValue}>{user?._id ?? ''}</Text>

            <Text style={styles.label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              style={styles.input}
            />

            <Text style={styles.label}>Username</Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              style={styles.input}
            />
          </ScrollView>

          <View style={styles.sheetActions}>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.sheetBtn, styles.cancelBtn]}
            >
              <Text style={styles.sheetBtnText}>Close</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onSave}
              disabled={saving}
              style={[
                styles.sheetBtn,
                styles.saveBtn,
                saving && { opacity: 0.7 },
              ]}
            >
              <Text style={styles.sheetBtnText}>
                {saving ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  sheetTitle: { fontSize: 18, fontWeight: '700' },
  label: { fontSize: 12, color: '#666', marginTop: 8, marginBottom: 4 },
  readonlyValue: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 15,
    backgroundColor: '#f9f9f9',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 15,
  },
  sheetActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  sheetBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 8,
  },
  cancelBtn: { backgroundColor: '#eee', marginRight: 8 },
  saveBtn: { backgroundColor: '#2e6ef7' },
  sheetBtnText: { color: '#000', fontWeight: '600' },
});
