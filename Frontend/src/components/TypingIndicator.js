import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const TypingIndicator = ({ users }) => {
  if (users.length === 0) return null;
  let text = '';
  if (users.length === 1) text = `${users[0]} is typing...`;
  else if (users.length === 2) text = `${users[0]} and ${users[1]} are typing...`;
  else text = 'Several people are typing...';
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingVertical: 4, marginTop: 4, borderTopWidth: 1, borderTopColor: '#ddd' },
  text: { fontStyle: 'italic', fontSize: 12, color: '#666' },
});

export default TypingIndicator;