import React, { useContext, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { navigationRef, resetTo } from './navigationService';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthContext } from '../context/AuthContext';
import LoadingScreen from '../components/LoadingScreen';

// Import screens
import LoginScreen from '../screens/LoginScreen';
import ChatListScreen from '../screens/ChatListScreen';
import ChatScreen from '../screens/ChatScreen';
import NewChatScreen from '../screens/NewChatScreen';
import ProfileScreen from '../screens/ProfileScreen'; // ✅ Added ProfileScreen import

const Stack = createStackNavigator();

export default function AppNavigator() {
  const { user, loading } = useContext(AuthContext);

  console.log('🔍 AppNavigator - user:', user?.displayName || 'null');
  console.log('🔍 AppNavigator - loading:', loading);

  useEffect(() => {
    console.log('🔍 AppNavigator useEffect - user changed:', user?.displayName || 'null');
    if (!user && !loading) {
      console.log('🔍 User is null, resetting to Login');
      setTimeout(() => {
        resetTo('Login');
      }, 100);
    }
  }, [user, loading]);

  if (loading) {
    return <LoadingScreen message="Loading..." />;
  }

  const initialRouteName = user ? 'ChatList' : 'Login';

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRouteName={initialRouteName}
        screenOptions={{
          headerStyle: {
            backgroundColor: '#075E54',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {/* Login Screen – no header */}
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />

        {/* Chat List Screen – no header (custom header inside) */}
        <Stack.Screen 
          name="ChatList" 
          component={ChatListScreen} 
          options={{ headerShown: false }} 
        />

        {/* Chat Screen – shows contact name as title */}
        <Stack.Screen 
          name="Chat" 
          component={ChatScreen} 
          options={({ route }) => ({ 
            title: route.params?.displayName || route.params?.contact || 'Chat', 
            headerBackTitle: 'Back' 
          })} 
        />

        {/* New Chat Screen – no header (custom header inside) */}
        <Stack.Screen 
          name="NewChat" 
          component={NewChatScreen} 
          options={{ headerShown: false }} 
        />

        {/* ✅ Profile Screen – no header (custom header inside) */}
        <Stack.Screen 
          name="Profile" 
          component={ProfileScreen} 
          options={{ headerShown: false }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}