import React from 'react';
import {
  Modal,
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import type { User } from '../apis/userService';

interface Props {
  visible: boolean;
  user: User | null;
  onClose: () => void;
}

function initials(name?: string) {
  if (!name) return '';
  return name
    .split(' ')
    .map(n => n[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('');
}

export default function ViewUserModal({ visible, user, onClose }: Props) {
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
            <Text style={styles.sheetTitle}>User Details</Text>

            <Ionicons
              name="close-circle"
              size={24}
              color="#333"
              style={{ alignSelf: 'flex-end', margin: 8 }}
              onPress={onClose}
            />
          </View>

          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={styles.avatar}>
              {user?.image ? (
                <ActivityIndicator />
              ) : (
                <Text style={styles.avatarText}>
                  {initials(user?.username ?? user?.email)}
                </Text>
              )}
            </View>

            <Text style={styles.label}>User ID</Text>
            <Text style={styles.readonlyValue}>{user?._id ?? ''}</Text>

            <Text style={styles.label}>Email</Text>
            <Text style={styles.readonlyValue}>{user?.email ?? ''}</Text>

            <Text style={styles.label}>Username</Text>
            <Text style={styles.readonlyValue}>{user?.username ?? ''}</Text>
          </ScrollView>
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
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '700', color: '#111827' },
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
});
