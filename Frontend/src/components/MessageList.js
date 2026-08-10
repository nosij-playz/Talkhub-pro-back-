import React from 'react';
import { FlatList, StyleSheet, View, Text } from 'react-native';
import MessageBubble from './MessageBubble';

const MessageList = ({ messages, currentUser }) => {
  if (!messages || messages.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text>No messages yet. Start chatting!</Text>
      </View>
    );
  }
  return (
    <FlatList
      data={messages}
      keyExtractor={(item) => item._id || item.timestamp.toString()}
      renderItem={({ item }) => (
        <MessageBubble message={item} isOwn={item.username === currentUser} />
      )}
      contentContainerStyle={styles.listContainer}
    />
  );
};

const styles = StyleSheet.create({
  listContainer: { padding: 10 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

export default MessageList;