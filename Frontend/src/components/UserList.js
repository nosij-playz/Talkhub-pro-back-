import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

const UserList = ({ users }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Online ({users.length})</Text>
      <FlatList
        data={users}
        keyExtractor={(item) => item.username}
        renderItem={({ item }) => (
          <View style={styles.userItem}>
            <View style={styles.statusDot} />
            <Text style={styles.username}>{item.displayName || item.username}</Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontWeight: 'bold', fontSize: 14, marginBottom: 8, color: '#333' },
  userItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'green', marginRight: 6 },
  username: { fontSize: 12 },
});

export default UserList;