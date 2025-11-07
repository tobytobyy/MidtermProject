import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import UserService, { User } from '../apis/userService';

type Props = {
  visible: boolean;
  user?: User | null;
  onClose: () => void;
  onSuccess?: (updated?: User) => void;
};

export default function ChangePasswordModal({
  visible,
  user,
  onClose,
  onSuccess,
}: Props) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
  };

  const handleSubmit = async () => {
    if (!user) return Alert.alert('No user', 'User not available');
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return Alert.alert('Validation', 'Please fill all fields');
    }
    if (newPassword !== confirmNewPassword) {
      return Alert.alert('Validation', 'New passwords do not match');
    }
    if (newPassword.length < 6) {
      return Alert.alert(
        'Validation',
        'New password must be at least 6 characters',
      );
    }

    try {
      setSubmitting(true);
      const updated = await UserService.changePassword(
        user._id,
        currentPassword,
        newPassword,
      );
      reset();
      onClose();
      onSuccess && onSuccess(updated);
      Alert.alert('Success', 'Password changed successfully');
    } catch (err: any) {
      console.error('Change password failed', err);
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Could not change password';
      Alert.alert('Error', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Change Password</Text>

          <Text style={styles.label}>Current password</Text>
          <TextInput
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            style={styles.input}
            placeholder="Current password"
          />

          <Text style={styles.label}>New password</Text>
          <TextInput
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            style={styles.input}
            placeholder="New password"
          />

          <Text style={styles.label}>Confirm new password</Text>
          <TextInput
            value={confirmNewPassword}
            onChangeText={setConfirmNewPassword}
            secureTextEntry
            style={styles.input}
            placeholder="Confirm new password"
          />

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.btn, styles.cancel]}
              onPress={() => {
                reset();
                onClose();
              }}
              disabled={submitting}
            >
              <Text style={[styles.btnText, { color: '#111' }]}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, styles.save]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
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
  title: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  label: { fontSize: 12, color: '#6b7280', marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 10,
    marginTop: 6,
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 },
  btn: { padding: 10, borderRadius: 8, minWidth: 90, alignItems: 'center' },
  cancel: { backgroundColor: '#e5e7eb', marginRight: 8 },
  save: { backgroundColor: '#1f6feb' },
  btnText: { color: '#fff', fontWeight: '600' },
});
