import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { resetTo } from '../navigation/navigationService';
import { API_BASE } from '../config';

const AuthContext = createContext();

const normalizeUser = (userData, authToken) => {
  const userId = userData?._id || userData?.id || userData?.userId;
  return {
    ...userData,
    _id: userId,
    id: userId,
    token: authToken,
    displayName: userData?.displayName || userData?.username || 'User'
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const validateToken = async (authToken) => {
    try {
      const response = await fetch(`${API_BASE}/api/auth/validate`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });
      return response.ok;
    } catch (error) {
      console.warn('⚠️ Token validation failed due to network error:', error.message);
      return true;
    }
  };

  useEffect(() => {
    const loadAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('token');
        const storedUser = await AsyncStorage.getItem('user');

        console.log('🔍 Auth check - Token:', storedToken ? '✅ Present' : '❌ Missing');
        console.log('🔍 Auth check - User:', storedUser ? '✅ Present' : '❌ Missing');

        if (!storedToken || !storedUser) {
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('user');
          setToken(null);
          setUser(null);
          setLoading(false);
          return;
        }

        const isValid = await validateToken(storedToken);
        console.log('🔍 Token validation:', isValid ? '✅ Valid' : '❌ Invalid');

        if (!isValid) {
          console.warn('⚠️ Token invalid - clearing storage');
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('user');
          setToken(null);
          setUser(null);
          setLoading(false);
          return;
        }

        const parsedUser = JSON.parse(storedUser);
        const normalizedUser = normalizeUser(parsedUser, storedToken);
        setToken(storedToken);
        setUser(normalizedUser);
        console.log('✅ Auth loaded successfully for user:', normalizedUser.displayName);
      } catch (error) {
        console.error('❌ Auth check error:', error);
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    loadAuth();
  }, []);

  const login = async (userData, authToken) => {
    try {
      console.log('🔑 Login - Token received:', authToken ? '✅' : '❌');
      console.log('👤 User received:', userData);

      if (!userData || !authToken) {
        throw new Error('Missing user data or token');
      }

      const normalizedUser = normalizeUser(userData, authToken);
      setUser(normalizedUser);
      setToken(authToken);

      await AsyncStorage.setItem('token', authToken);
      await AsyncStorage.setItem('user', JSON.stringify(normalizedUser));

      // Verify storage
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');
      console.log('📦 Storage verified - Token:', storedToken ? '✅' : '❌');
      console.log('📦 Storage verified - User:', storedUser ? '✅' : '❌');

      return normalizedUser;
    } catch (error) {
      console.error('❌ Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      console.log('🔓 AuthContext.logout() called');
      console.log('🔓 Current user:', user?.displayName || 'Unknown');

      // Clear state
      setUser(null);
      setToken(null);
      console.log('✅ State cleared');

      // Clear storage
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      console.log('✅ Storage cleared');

      // Verify storage is cleared
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');
      console.log('📦 Token after clear:', storedToken ? '❌ Still present' : '✅ Cleared');
      console.log('📦 User after clear:', storedUser ? '❌ Still present' : '✅ Cleared');

      // ✅ Use resetTo helper (handles readiness + retry)
      resetTo('Login');
      console.log('✅ Logout complete');
    } catch (error) {
      console.error('❌ Logout error:', error);
      // ✅ Even if navigation fails, clear state
      setUser(null);
      setToken(null);
      try {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
      } catch (_) {}
    }
  };

  const updateUser = async (userData) => {
    try {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      console.log('✅ User updated:', updatedUser.displayName);
      return updatedUser;
    } catch (error) {
      console.error('❌ Update user error:', error);
      throw error;
    }
  };
  const getToken = async () => {
    try {
      return await AsyncStorage.getItem('token');
    } catch (error) {
      console.error('❌ Get token error:', error);
      return null;
    }
  };

  const isAuthenticated = () => {
    return !!user && !!token;
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      logout,
      updateUser,
      getToken,
      isAuthenticated
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export { AuthContext };