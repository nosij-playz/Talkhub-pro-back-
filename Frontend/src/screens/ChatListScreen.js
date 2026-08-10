import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  Text,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  Animated,
} from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { API_BASE } from '../config';
import { Colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function ChatListScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const { showToast } = useToast();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [logoutConfirmVisible, setLogoutConfirmVisible] = useState(false);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const fetchConversations = useCallback(async () => {
    try {
      const token = user?.token || user?.authToken || '';
      const response = await fetch(`${API_BASE}/api/messages/conversations`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          await logout();
          showToast('Session expired. Please login again.', 'error');
          return;
        }
        throw new Error('Failed to fetch conversations');
      }

      const data = await response.json();
      setConversations(data);
    } catch (error) {
      console.error('❌ Error fetching conversations:', error);
      showToast('Failed to load conversations', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, logout, showToast]);

  useEffect(() => {
    if (user) {
      fetchConversations();
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }
  }, [fetchConversations, user]);

  // ✅ Socket listeners
  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = (message) => {
      setConversations((prev) => {
        const otherUserId = message.sender === user._id ? message.receiver : message.sender;
        const existingIndex = prev.findIndex((c) => c.contactId === otherUserId);

        if (existingIndex !== -1) {
          const updated = [...prev];
          const [movedItem] = updated.splice(existingIndex, 1);
          return [{
            ...movedItem,
            displayName: message.displayName || movedItem.displayName || 'Unknown',
            lastMessage: message.text,
            lastMessageTime: message.timestamp,
            unreadCount: message.sender === user._id ? movedItem.unreadCount : (movedItem.unreadCount || 0) + 1,
          }, ...updated];
        }

        return [{
          contactId: otherUserId,
          displayName: message.displayName || message.senderDisplayName || message.senderUsername || 'Unknown',
          lastMessage: message.text,
          lastMessageTime: message.timestamp,
          unreadCount: message.sender === user._id ? 0 : 1,
        }, ...prev];
      });
    };

    socket.on('newMessage', handleNewMessage);
    return () => socket.off('newMessage', handleNewMessage);
  }, [socket, user]);

  // ✅ Logout handler
  const handleLogout = () => {
    console.log('🔍 Logout button pressed');
    setLogoutConfirmVisible(true);
  };

  const confirmLogout = async () => {
    console.log('🔍 Logout confirmed');
    setLogoutConfirmVisible(false);
    try {
      console.log('🔍 Disconnecting socket...');
      if (socket) {
        socket.disconnect();
      }

      console.log('🔍 Calling logout from AuthContext...');
      await logout();

      // ✅ Fallback: force navigation if state doesn't update
      setTimeout(() => {
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          })
        );
      }, 500);

      console.log('✅ Logout successful');
      showToast('Logged out successfully', 'info');
    } catch (error) {
      console.error('❌ Logout failed:', error);
      showToast('Logout failed', 'error');
    }
  };

  const getColorFromName = (name) => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', '#FF8A5C', '#A8E6CF'];
    if (!name) return colors[0];
    return colors[name.charCodeAt(0) % colors.length];
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 60000);
    if (diff < 1) return 'now';
    if (diff < 60) return `${diff}m`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h`;
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const ChatItem = ({ item, index, onPress }) => {
    const isOnline = onlineUsers?.some((u) => (u._id || u.id) === item.contactId) || false;
    const initial = item.displayName?.charAt(0).toUpperCase() || '?';
    const slideAnim = React.useRef(new Animated.Value(50)).current;

    React.useEffect(() => {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }).start();
    }, []);

    return (
      <Animated.View style={{ transform: [{ translateY: slideAnim }] }}>
        <TouchableOpacity style={styles.chatItem} onPress={onPress} activeOpacity={0.7}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: getColorFromName(item.displayName) }]}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
            {isOnline && <View style={styles.onlineDot} />}
          </View>
          <View style={styles.chatInfo}>
            <Text style={styles.contactName} numberOfLines={1}>{item.displayName}</Text>
            <Text style={styles.lastMessage} numberOfLines={1}>
              {item.lastMessage || 'No messages yet'}
            </Text>
          </View>
          <View style={styles.rightContainer}>
            {item.lastMessageTime && (
              <Text style={styles.timeText}>{formatTime(item.lastMessageTime)}</Text>
            )}
            {item.unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{item.unreadCount > 99 ? '99+' : item.unreadCount}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const filteredConversations = conversations.filter(conv =>
    conv.displayName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading chats...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Chats</Text>
            <Text style={styles.headerSubtitle}>
              {conversations.length} conversations
            </Text>
          </View>
          <View style={styles.headerActions}>
            {/* ✅ Profile Button */}
            <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.headerButton}>
              <Ionicons name="person-circle-outline" size={28} color={Colors.white} />
            </TouchableOpacity>

            {/* New Chat Button */}
            <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.headerButton}>
              <Ionicons name="chatbubble-outline" size={24} color={Colors.white} />
            </TouchableOpacity>

            {/* Logout Button */}
            <TouchableOpacity onPress={handleLogout} style={styles.headerButton}>
              <Ionicons name="log-out-outline" size={24} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.gray} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search conversations..."
            placeholderTextColor={Colors.gray}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={Colors.gray} />
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={filteredConversations}
          keyExtractor={(item) => item.contactId || item._id}
          renderItem={({ item, index }) => (
            <ChatItem
              item={item}
              index={index}
              onPress={() => navigation.navigate('Chat', {
                contactId: item.contactId,
                displayName: item.displayName
              })}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchConversations(); }}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubbles-outline" size={80} color={Colors.lightGray} />
              <Text style={styles.emptyText}>No conversations yet</Text>
              <Text style={styles.emptySubText}>Tap + to start a new chat</Text>
            </View>
          }
        />
      </Animated.View>

      {/* ✅ New Chat Modal – No textbox, just navigates to NewChatScreen */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Chat</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.darkGray} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setModalVisible(false);
                navigation.navigate('NewChat');
              }}
            >
              <Ionicons name="people-outline" size={24} color={Colors.white} style={styles.modalButtonIcon} />
              <Text style={styles.modalButtonText}>Start New Chat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={logoutConfirmVisible}
        onRequestClose={() => setLogoutConfirmVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Logout</Text>
            </View>
            <Text style={styles.confirmMessage}>Are you sure you want to logout?</Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  console.log('🔍 Logout cancelled');
                  setLogoutConfirmVisible(false);
                }}
              >
                <Text style={[styles.modalButtonText, styles.cancelButtonText]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={confirmLogout}
              >
                <Text style={styles.modalButtonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  content: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.white },
  loadingText: { marginTop: 10, color: Colors.gray, fontSize: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  headerButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    height: 48,
  },
  searchIcon: { marginRight: 12 },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: Colors.black,
  },
  listContent: { flexGrow: 1 },
  chatItem: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    alignItems: 'center',
  },
  avatarContainer: { position: 'relative', marginRight: 15 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: Colors.white, fontSize: 22, fontWeight: 'bold' },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.success,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  chatInfo: { flex: 1 },
  contactName: { fontSize: 16, fontWeight: 'bold', color: Colors.black, marginBottom: 3 },
  lastMessage: { fontSize: 14, color: Colors.darkGray },
  rightContainer: { alignItems: 'flex-end', marginLeft: 10 },
  timeText: { fontSize: 12, color: Colors.gray, marginBottom: 5 },
  unreadBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: { color: Colors.white, fontSize: 12, fontWeight: 'bold' },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: { fontSize: 18, color: Colors.darkGray, marginTop: 16, fontWeight: 'bold' },
  emptySubText: { fontSize: 14, color: Colors.gray, marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    width: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.black },
  modalButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonIcon: {
    marginRight: 12,
  },
  modalButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  confirmMessage: { fontSize: 16, color: Colors.darkGray, marginBottom: 20, textAlign: 'center' },
  confirmActions: { flexDirection: 'row', gap: 12 },
  cancelButton: { flex: 1, backgroundColor: Colors.lightGray },
  cancelButtonText: { color: Colors.darkGray },
  confirmButton: { flex: 1 },
});