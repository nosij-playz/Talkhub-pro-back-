import React from 'react';
import { StatusBar, SafeAreaView } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import { SocketProvider } from './src/context/SocketContext';
import { ToastProvider } from './src/context/ToastContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <ToastProvider>
          <SafeAreaView style={{ flex: 1, backgroundColor: '#075E54' }}>
            <StatusBar barStyle="light-content" backgroundColor="#075E54" />
            <AppNavigator />
          </SafeAreaView>
        </ToastProvider>
      </SocketProvider>
    </AuthProvider>
  );
}