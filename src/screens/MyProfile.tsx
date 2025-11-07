import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import UserService, { User } from '../apis/userService';
import EditUserModal from '../components/EditUserModal';
import ChangePasswordModal from '../components/ChangePasswordModal';
import { useAuth } from '../context/authContext';

function initials(name?: string) {
  if (!name) return '';
  return name
    .split(' ')
    .map(n => n[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('');
}

function MyProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [editVisible, setEditVisible] = useState<boolean>(false);
  const [uploadingAvatar, setUploadingAvatar] = useState<boolean>(false);
  const [changePassVisible, setChangePassVisible] = useState<boolean>(false);
  const auth = useAuth();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const u = await UserService.getCurrentUser();
        if (mounted) setUser(u);
      } catch (err: any) {
        console.error('Failed to load profile', err);
        Alert.alert(
          'Error',
          err?.response?.data?.message ||
            err.message ||
            'Could not load profile',
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [auth]);

  const handleLogout = async () => {
    try {
      await auth.logout();
    } catch (err: any) {
      Alert.alert('Logout failed', err?.message || '');
    }
  };

  const handleDeleteAccount = () => {
    if (!user) return;
    Alert.alert(
      'Delete account',
      'Are you sure? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await UserService.deleteUser(user._id);
              await auth.logout();
            } catch (err: any) {
              console.error('Delete account failed', err);
              Alert.alert(
                'Delete failed',
                err?.response?.data?.message ||
                  err.message ||
                  'Could not delete account',
              );
            }
          },
        },
      ],
    );
  };

  const pickImage = () => {
    Alert.alert('Choose image', undefined, [
      { text: 'Take Photo', onPress: () => takePhoto() },
      { text: 'Choose from Library', onPress: () => chooseFromLibrary() },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const chooseFromLibrary = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
    if (res.didCancel) return;
    const asset = res.assets && res.assets[0];
    if (!asset || !asset.uri) return;
    await uploadAvatarAsset(asset.uri, asset.fileName, asset.type);
  };

  const takePhoto = async () => {
    const res = await launchCamera({ mediaType: 'photo', quality: 0.8 });
    if (res.didCancel) return;
    const asset = res.assets && res.assets[0];
    if (!asset || !asset.uri) return;
    await uploadAvatarAsset(asset.uri, asset.fileName, asset.type);
  };

  const uploadAvatarAsset = async (
    uri?: string,
    name?: string,
    type?: string,
  ) => {
    if (!user) return;
    try {
      setUploadingAvatar(true);
      const fileName = name || `avatar-${Date.now()}.jpg`;
      const fileType = type || 'image/jpeg';
      const form = new FormData();

      form.append('images', { uri, name: fileName, type: fileType });
      const updated = await UserService.uploadAvatar(user._id, form as any);
      setUser(updated as User);
    } catch (err: any) {
      console.error('Upload avatar failed', {
        message: err?.message,
        status: err?.response?.status,
        data: err?.response?.data,
      });
      Alert.alert(
        'Upload failed',
        err?.response?.data?.message ||
          err?.message ||
          'Could not upload avatar',
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={pickImage}
          accessibilityLabel="Change avatar"
        >
          {(user as any)?.image ||
          (user as any)?.avatarUrl ||
          (user as any).avatar ? (
            <Image
              source={{
                uri:
                  (user as any).image ||
                  (user as any).avatarUrl ||
                  (user as any).avatar,
              }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatar} accessibilityLabel="User avatar">
              {uploadingAvatar ? (
                <ActivityIndicator />
              ) : (
                <Text style={styles.avatarText}>
                  {initials(user?.username ?? user?.email)}
                </Text>
              )}
            </View>
          )}
        </TouchableOpacity>
        <Text style={styles.name}>{user?.username ?? '—'}</Text>
        <Text style={styles.email}>{user?.email ?? '—'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Username</Text>
        <Text style={styles.value}>{user?.username ?? ''}</Text>

        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user?.email ?? ''}</Text>

        <Text style={styles.label}>Password</Text>
        <Text style={styles.value}>********</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.btn, styles.editBtn]}
          onPress={() => setEditVisible(true)}
        >
          <Text style={styles.btnText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: '#2563eb' }]}
          onPress={() => setChangePassVisible(true)}
        >
          <Text style={styles.btnText}>Change Password</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.logoutBtn]}
          onPress={handleLogout}
        >
          <Text style={styles.btnText}>Logout</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.deleteBtn]}
          onPress={handleDeleteAccount}
        >
          <Text style={styles.btnText}>Delete Account</Text>
        </TouchableOpacity>
      </View>

      <EditUserModal
        visible={editVisible}
        user={user}
        onClose={() => setEditVisible(false)}
        onUpdated={updated => {
          setUser(updated);
        }}
      />
      <ChangePasswordModal
        visible={changePassVisible}
        user={user}
        onClose={() => setChangePassVisible(false)}
        onSuccess={updated => {
          if (updated) setUser(updated);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 20 },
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
  name: { fontSize: 20, fontWeight: '700' },
  email: { color: '#6b7280', marginTop: 4 },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  label: { fontSize: 12, color: '#6b7280', marginTop: 8 },
  value: { fontSize: 16, color: '#111827', marginTop: 4 },
  actions: { flexDirection: 'column', gap: 10 },
  btn: { padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
  editBtn: { backgroundColor: '#1f6feb' },
  logoutBtn: { backgroundColor: '#f59e0b' },
  deleteBtn: { backgroundColor: '#ef4444' },
  btnText: { color: '#fff', fontWeight: '600' },
});

export default MyProfile;
