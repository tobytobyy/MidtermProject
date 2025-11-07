import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import UserService, { User } from '../apis/userService';
import ViewUserModal from '../components/ViewUserModal';
import EditUserModal from '../components/EditUserModal';

function HomeScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [viewModalVisible, setViewModalVisible] = useState<boolean>(false);
  const [editModalVisible, setEditModalVisible] = useState<boolean>(false);

  useEffect(() => {
    const controller = new AbortController();
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const data = await UserService.getUsers(controller.signal);
        setUsers(data || []);
      } catch (err: any) {
        if (err?.name === 'CanceledError' || err?.name === 'AbortError') return;
        console.error('Failed to fetch users', err);
        Alert.alert(
          'Error',
          err?.response?.data?.message || err.message || 'Failed to load users',
        );
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
    return () => {
      controller.abort();
    };
  }, []);

  const handleView = (user: User) => {
    setSelectedUser(user);
    setViewModalVisible(true);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setEditModalVisible(true);
  };

  const handleDelete = (user: User) => {
    Alert.alert(
      'Delete user',
      `Are you sure you want to delete ${user.username}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await UserService.deleteUser(user._id);
              setUsers(curr => curr.filter(u => u._id !== user._id));
            } catch (err: any) {
              console.error('Failed to delete user', err);
              Alert.alert(
                'Delete failed',
                err?.response?.data?.message ||
                  err.message ||
                  'Could not delete user',
              );
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: { item: User }) => (
    <View style={styles.row}>
      <View style={styles.cellLarge}>
        <Text style={styles.email}>{item.email}</Text>
      </View>

      <View style={styles.cell}>
        <Text style={styles.username}>{item.username}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.viewButton]}
          onPress={() => handleView(item)}
          accessibilityLabel={`View ${item.username}`}
        >
          <Text style={styles.actionText}>View</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => handleEdit(item)}
          accessibilityLabel={`Edit ${item.username}`}
        >
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(item)}
          accessibilityLabel={`Delete ${item.username}`}
        >
          <Text style={styles.actionText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Total Users: {users.length}</Text>

      <View style={styles.tableHeader}>
        <Text style={[styles.headerCellLarge]}>Email</Text>
        <Text style={[styles.headerCell]}>Username</Text>
        <Text style={[styles.headerCell, styles.headerActions]}>Actions</Text>
      </View>

      {loadingUsers ? (
        <ActivityIndicator size="large" style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={users}
          keyExtractor={item => item._id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={() => (
            <View style={styles.empty}>
              <Text>No users available</Text>
            </View>
          )}
        />
      )}

      <ViewUserModal
        visible={viewModalVisible}
        user={selectedUser}
        onClose={() => {
          setViewModalVisible(false);
          setSelectedUser(null);
        }}
      />

      <EditUserModal
        visible={editModalVisible}
        user={selectedUser}
        onClose={() => {
          setEditModalVisible(false);
          setSelectedUser(null);
        }}
        onUpdated={updated => {
          setUsers(curr =>
            curr.map(u => (u._id === updated._id ? updated : u)),
          );
          setEditModalVisible(false);
          setSelectedUser(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 20 },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#cccccc',
  },
  headerCellLarge: { flex: 2, fontWeight: '600' },
  headerCell: { flex: 1, fontWeight: '600' },
  headerActions: { textAlign: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  cellLarge: { flex: 2 },
  cell: { flex: 1 },
  email: { fontSize: 14 },
  username: { fontSize: 14 },
  actions: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  actionButton: {
    width: '100%',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    marginVertical: 4,
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  viewButton: { backgroundColor: '#e6f0ff' },
  editButton: { backgroundColor: '#f9e7cfff' },
  deleteButton: { backgroundColor: '#ffd7d7ff' },
  actionText: { fontSize: 14 },
  separator: { height: 1, backgroundColor: '#cccccc' },
  empty: { padding: 20, alignItems: 'center' },
});

export default HomeScreen;
