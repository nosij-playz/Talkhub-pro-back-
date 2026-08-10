import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  Text,
  TextInput,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { API_BASE } from '../config';
import { Colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function NewChatScreen({ navigation }) {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = user?.token || user?.authToken || '';
      
      console.log('📡 Fetching all users...');
      const response = await fetch(`${API_BASE}/api/users`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          showToast('Session expired. Please login again.', 'error');
          navigation.replace('Login');
          return;
        }
        throw new Error('Failed to fetch users');
      }

      const data = await response.json();
      console.log(`✅ Found ${data.length} users total`);
      
      // ✅ Filter out the current user
      const filtered = data.filter((u) => u._id !== user._id && u.username !== user.username);
      console.log(`✅ ${filtered.length} other users available`);
      
      setUsers(filtered);
      setFilteredUsers(filtered);
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      showToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getColorFromName = (name) => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', '#FF8A5C', '#A8E6CF'];
    if (!name) return colors[0];
    return colors[name.charCodeAt(0) % colors.length];
  };

  const UserItem = ({ item }) => {
    const isOnline = onlineUsers?.some((u) => (u._id || u.id) === item._id) || false;
    const initial = (item.displayName || item.username || '?').charAt(0).toUpperCase();

    return (
      <TouchableOpacity
        style={styles.userItem}
        onPress={() => {
          console.log(`👤 Selected user: ${item.displayName || item.username}`);
          navigation.navigate('Chat', {
            contactId: item._id,
            displayName: item.displayName || item.username
          });
        }}
        activeOpacity={0.7}
      >
        <View style={styles.avatarContainer}>
          <View style={[styles.avatar, { backgroundColor: getColorFromName(item.displayName || item.username) }]}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          {isOnline && <View style={styles.onlineDot} />}
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.displayName || item.username}</Text>
          <Text style={styles.userStatus}>
            {isOnline ? '🟢 Online' : '⚪ Offline'}
            {' • '}
            @{item.username}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.gray} />
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading users...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Chat</Text>
        <View style={styles.headerRight} />
      </View>

      {/* User Count */}
      <View style={styles.userCountContainer}>
        <Text style={styles.userCountText}>
          {filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'} available
        </Text>
      </View>

      {/* User List */}
      <FlatList
        data={filteredUsers}
        renderItem={({ item }) => <UserItem item={item} />}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={60} color={Colors.lightGray} />
            <Text style={styles.emptyText}>No other users available</Text>
            <Text style={styles.emptySubText}>Invite your friends to join!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  loadingText: {
    marginTop: 10,
    color: Colors.gray,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: Colors.primary,
    paddingTop: 50,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerRight: {
    width: 32,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    height: 48,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: Colors.black,
  },
  userCountContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  userCountText: {
    fontSize: 13,
    color: Colors.gray,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    flexGrow: 1,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    backgroundColor: Colors.white,
    borderRadius: 10,
    marginVertical: 2,
    paddingHorizontal: 12,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.success,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
  },
  userStatus: {
    fontSize: 13,
    color: Colors.gray,
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    color: Colors.darkGray,
    marginTop: 16,
    fontWeight: 'bold',
  },
  emptySubText: {
    fontSize: 14,
    color: Colors.gray,
    marginTop: 4,
  },
});