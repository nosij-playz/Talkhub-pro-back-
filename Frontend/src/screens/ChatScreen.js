import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  SafeAreaView,
  FlatList,
  Animated,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { API_BASE } from '../config';
import { Colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import MessageBubble from '../components/MessageBubble';

export default function ChatScreen({ route, navigation }) {
  const { contactId, displayName } = route.params || {};
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const { showToast } = useToast();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const [resolvedDisplayName, setResolvedDisplayName] = useState(displayName || 'Chat');
  const [isContactOnline, setIsContactOnline] = useState(false);
  const flatListRef = useRef(null);
  const timeoutRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // ✅ Check if contact is online
  useEffect(() => {
    const online = onlineUsers?.some((u) => {
      const userId = u._id || u.id;
      return userId === contactId;
    }) || false;
    setIsContactOnline(online);
  }, [onlineUsers, contactId]);

  // ✅ Resolve display name from messages
  useEffect(() => {
    const nameFromMessages = messages.find(
      (message) => message.displayName && message.displayName !== 'Unknown' && message.displayName !== 'User'
    )?.displayName;
    if (nameFromMessages) {
      setResolvedDisplayName(nameFromMessages);
    } else if (displayName && displayName !== 'Unknown' && displayName !== 'User') {
      setResolvedDisplayName(displayName);
    }
  }, [displayName, messages]);

  // ✅ Set navigation header
  useEffect(() => {
    navigation.setOptions({
      title: resolvedDisplayName || 'Chat',
      headerRight: () => (
        <View style={styles.headerRight}>
          <View style={[styles.statusDot, { backgroundColor: isContactOnline ? Colors.success : Colors.gray }]} />
          <Text style={styles.statusText}>{isContactOnline ? 'Online' : 'Offline'}</Text>
        </View>
      ),
    });
  }, [navigation, resolvedDisplayName, isContactOnline]);

  // ✅ Load messages
  useEffect(() => {
    const token = user?.token || user?.authToken;
    if (!contactId || !token) return;

    // ✅ Validate contactId is a valid Mongo ObjectId (24 hex chars)
    const isValidObjectId = /^[a-fA-F0-9]{24}$/.test(String(contactId));
    if (!isValidObjectId) {
      console.warn(`⚠️ Invalid contactId: ${contactId}. Skipping message fetch.`);
      setLoading(false);
      setMessages([]);
      return;
    }

    let cancelled = false;

    const loadMessages = async () => {
      try {
        setLoading(true);
        const encodedContactId = encodeURIComponent(contactId);

        console.log(`📡 Loading messages with contact: ${contactId}`);
        const response = await fetch(`${API_BASE}/api/messages/${encodedContactId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (cancelled) return;

        if (!response.ok) {
          if (response.status === 401) {
            showToast('Session expired. Please login again.', 'error');
            navigation.replace('Login');
            return;
          }
          if (response.status === 404) {
            showToast('User not found', 'error');
            navigation.goBack();
            return;
          }
          if (response.status === 500) {
            showToast('Server error. Please try again.', 'error');
            setMessages([]);
            return;
          }
          throw new Error('Failed to fetch messages');
        }

        const data = await response.json();
        if (cancelled) return;
        console.log(`✅ Loaded ${data.length} messages`);
        setMessages(data);
      } catch (error) {
        if (cancelled) return;
        console.error('❌ Error loading messages:', error);
        showToast('Failed to load messages', 'error');
      } finally {
        if (!cancelled) {
          setLoading(false);
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }).start();
        }
      }
    };

    loadMessages();

    return () => {
      cancelled = true;
    };
  }, [contactId, user?.token, user?.authToken, navigation, showToast, fadeAnim]);

  // ✅ Socket listeners
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message) => {
      // ✅ Check if message is for this chat
      const isForThisChat = (
        (message.sender === contactId && message.receiver === user._id) ||
        (message.sender === user._id && message.receiver === contactId)
      );

      if (isForThisChat) {
        console.log('📩 New message received:', message.text);
        setMessages((prev) => {
          // ✅ Replace temp message if exists
          const tempIndex = prev.findIndex(
            (item) =>
              item._id?.startsWith('temp_') &&
              item.text === message.text &&
              item.sender === message.sender &&
              item.receiver === message.receiver
          );

          if (tempIndex !== -1) {
            const updated = [...prev];
            updated[tempIndex] = { ...updated[tempIndex], ...message, _id: message._id || updated[tempIndex]._id };
            return updated;
          }

          return [...prev, message];
        });
      }
    };

    const handleTyping = (payload) => {
      if (payload.sender === contactId) {
        setIsTyping(payload.isTyping);
      }
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('typing', handleTyping);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('typing', handleTyping);
    };
  }, [socket, contactId, user._id]);

  // ✅ Auto-scroll to bottom
  useEffect(() => {
    if (flatListRef.current && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  // ✅ Send message
  const sendMessage = () => {
    if (!newMessage.trim() || !socket || sending) return;

    const text = newMessage.trim();
    setSending(true);
    setNewMessage('');

    const tempId = `temp_${Date.now()}`;
    const tempMessage = {
      _id: tempId,
      sender: user._id,
      receiver: contactId,
      text,
      timestamp: new Date().toISOString(),
      delivered: false,
      read: false,
      displayName: user.displayName || user.username,
    };

    setMessages((prev) => [...prev, tempMessage]);

    socket.emit('sendMessage', {
      sender: user._id,
      receiver: contactId,
      text,
      senderDisplayName: user.displayName || user.username,
      senderUsername: user.username,
    });

    socket.emit('typing', { sender: user._id, receiver: contactId, isTyping: false });
    setTimeout(() => setSending(false), 300);
  };

  // ✅ Handle typing
  const handleTypingChange = (text) => {
    setNewMessage(text);
    if (!socket) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    socket.emit('typing', { sender: user._id, receiver: contactId, isTyping: text.length > 0 });

    if (text.length > 0) {
      timeoutRef.current = setTimeout(() => {
        socket.emit('typing', { sender: user._id, receiver: contactId, isTyping: false });
      }, 2000);
    }
  };

  // ✅ Render message
  const renderMessage = ({ item }) => (
    <MessageBubble
      message={item}
      isOwn={item.sender === user._id}
      displayName={item.displayName || resolvedDisplayName}
    />
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading messages...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <Animated.View style={[styles.messageContainer, { opacity: fadeAnim }]}>
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item, index) => item._id || `temp_${index}`}
            contentContainerStyle={styles.messageList}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="chatbubble-outline" size={60} color={Colors.lightGray} />
                <Text style={styles.emptyText}>No messages yet</Text>
                <Text style={styles.emptySubText}>Say hello to {resolvedDisplayName}!</Text>
              </View>
            }
          />
        </Animated.View>

        {isTyping && (
          <View style={styles.typingIndicator}>
            <Text style={styles.typingText}>{resolvedDisplayName || 'Someone'} is typing...</Text>
          </View>
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={newMessage}
            onChangeText={handleTypingChange}
            placeholder="Type a message..."
            placeholderTextColor={Colors.gray}
            multiline
            maxLength={500}
            editable={!sending}
          />
          <TouchableOpacity
            onPress={sendMessage}
            style={[styles.sendButton, !newMessage.trim() && styles.sendButtonDisabled]}
            disabled={!newMessage.trim() || sending}
            activeOpacity={0.7}
          >
            <Ionicons name="send" size={22} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ECE5DD' },
  keyboardView: { flex: 1 },
  messageContainer: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.white },
  loadingText: { marginTop: 10, color: Colors.gray, fontSize: 16 },
  headerRight: { flexDirection: 'row', alignItems: 'center', marginRight: 15 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  statusText: { color: Colors.white, fontSize: 12, fontWeight: '500' },
  messageList: { padding: 12, paddingBottom: 20, flexGrow: 1 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 18, color: Colors.darkGray, marginTop: 16, fontWeight: 'bold' },
  emptySubText: { fontSize: 14, color: Colors.gray, marginTop: 4 },
  typingIndicator: { paddingHorizontal: 15, paddingVertical: 6, backgroundColor: 'rgba(255,255,255,0.92)', borderTopWidth: 1, borderTopColor: Colors.lightGray },
  typingText: { color: Colors.darkGray, fontStyle: 'italic', fontSize: 13 },
  inputContainer: { flexDirection: 'row', padding: 10, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.lightGray, alignItems: 'flex-end', gap: 10 },
  input: { flex: 1, borderWidth: 1, borderColor: Colors.lightGray, borderRadius: 25, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10, maxHeight: 100, fontSize: 16, backgroundColor: '#f8f8f8', color: Colors.black },
  sendButton: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: Colors.primary, borderRadius: 25, minWidth: 50, height: 48 },
  sendButtonDisabled: { backgroundColor: Colors.gray },
});