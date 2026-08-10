import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';

const LoadingScreen = ({ message = "Loading..." }) => (
  <View style={styles.container}>
    <ActivityIndicator size="large" color="#25D366" />
    <Text style={styles.text}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  text: { marginTop: 10, fontSize: 16, color: '#666' }
});

export default LoadingScreen;