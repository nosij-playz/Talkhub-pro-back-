import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { API_BASE } from '../config';
import { Colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen({ navigation }) {
  const { user, token, logout, updateUser } = useAuth();
  const { showToast } = useToast();
  
  const [displayName, setDisplayName] = useState(user?.displayName || user?.username || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const fetchProfile = async () => {
    try {
      console.log('📡 API_BASE:', API_BASE);
      console.log('📡 Fetching profile from:', `${API_BASE}/api/auth/profile`);
      
      const response = await fetch(`${API_BASE}/api/auth/profile`, {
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
        throw new Error('Failed to load profile');
      }

      const data = await response.json();
      console.log('✅ Profile data:', data);
      if (data.displayName) {
        setDisplayName(data.displayName);
      }
    } catch (error) {
      console.error('❌ Error loading profile:', error);
      showToast('Failed to load profile', 'error');
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile();
    }
  }, [token]);

  const handleUpdateName = async () => {
    if (!displayName.trim()) {
      showToast('Display name is required', 'warning');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/auth/profile/name`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ displayName: displayName.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update name');
      }

      if (data.user) {
        await updateUser(data.user);
      }
      
      if (data.token) {
        await AsyncStorage.setItem('token', data.token);
      }

      setIsEditingName(false);
      showToast('Display name updated successfully!', 'success');
    } catch (error) {
      console.error('❌ Error updating name:', error);
      showToast(error.message || 'Failed to update name', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('Please fill all password fields', 'warning');
      return;
    }

    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'warning');
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match', 'warning');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/auth/profile/password`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to change password');
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsChangingPassword(false);
      showToast('Password changed successfully!', 'success');
    } catch (error) {
      console.error('❌ Error changing password:', error);
      showToast(error.message || 'Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ✅ FIXED: Logout handler with direct navigation
  const handleLogout = () => {
    console.log('🔍 Logout button pressed in ProfileScreen');
    
    // ✅ Use Alert or fallback to window.confirm for web
    const showConfirm = () => {
      if (Platform.OS === 'web') {
        // ✅ Web fallback
        if (window.confirm('Are you sure you want to logout?')) {
          performLogout();
        }
      } else {
        Alert.alert(
          'Logout',
          'Are you sure you want to logout?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Logout',
              style: 'destructive',
              onPress: performLogout,
            }
          ]
        );
      }
    };

    const performLogout = async () => {
      console.log('🔍 Logout confirmed');
      try {
        await logout();
        // ✅ Direct navigation to Login
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
        showToast('Logged out successfully', 'info');
      } catch (error) {
        console.error('❌ Logout failed:', error);
        showToast('Logout failed', 'error');
      }
    };

    showConfirm();
  };

  // ✅ FIXED: Back button handler
  const handleBack = () => {
    console.log('🔍 Back button pressed');
    // ✅ Go back to previous screen
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: 'ChatList' }],
      });
    }
  };

  const getInitial = () => {
    const name = displayName || user?.username || 'U';
    return name.charAt(0).toUpperCase();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.headerRight} />
        </View>

        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <View style={styles.avatarWrapper}>
            <View style={[styles.avatar, { backgroundColor: Colors.primary }]}>
              <Text style={styles.avatarText}>{getInitial()}</Text>
            </View>
          </View>
          <Text style={styles.username}>@{user?.username}</Text>
        </View>

        {/* Display Name Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="person-outline" size={22} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Display Name</Text>
          </View>
          
          {isEditingName ? (
            <View style={styles.editContainer}>
              <TextInput
                style={styles.input}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Enter display name"
                placeholderTextColor={Colors.gray}
                autoCapitalize="words"
              />
              <View style={styles.editActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.cancelButton]}
                  onPress={() => {
                    setDisplayName(user?.displayName || user?.username || '');
                    setIsEditingName(false);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.saveButton]}
                  onPress={handleUpdateName}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color={Colors.white} />
                  ) : (
                    <Text style={styles.saveButtonText}>Save</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => setIsEditingName(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.infoLabel}>Display Name</Text>
              <View style={styles.infoValueContainer}>
                <Text style={styles.infoValue}>{displayName}</Text>
                <Ionicons name="pencil-outline" size={18} color={Colors.gray} />
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* Password Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="lock-closed-outline" size={22} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Password</Text>
          </View>

          {isChangingPassword ? (
            <View style={styles.editContainer}>
              <View style={styles.passwordInputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color={Colors.gray} style={styles.inputIcon} />
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Current Password"
                  placeholderTextColor={Colors.gray}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry={!showCurrentPassword}
                />
                <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                  <Ionicons name={showCurrentPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color={Colors.gray} />
                </TouchableOpacity>
              </View>

              <View style={styles.passwordInputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color={Colors.gray} style={styles.inputIcon} />
                <TextInput
                  style={styles.passwordInput}
                  placeholder="New Password (min 6 characters)"
                  placeholderTextColor={Colors.gray}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showNewPassword}
                />
                <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                  <Ionicons name={showNewPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color={Colors.gray} />
                </TouchableOpacity>
              </View>

              <View style={styles.passwordInputWrapper}>
                <Ionicons name="checkmark-circle-outline" size={20} color={Colors.gray} style={styles.inputIcon} />
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Confirm New Password"
                  placeholderTextColor={Colors.gray}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
              </View>

              <View style={styles.editActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.cancelButton]}
                  onPress={() => {
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setIsChangingPassword(false);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.saveButton]}
                  onPress={handleChangePassword}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color={Colors.white} />
                  ) : (
                    <Text style={styles.saveButtonText}>Change</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => setIsChangingPassword(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.infoLabel}>Password</Text>
              <View style={styles.infoValueContainer}>
                <Text style={styles.infoValue}>••••••••</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.gray} />
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* ✅ Logout Button */}
        <TouchableOpacity 
          style={styles.logoutButton} 
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <Ionicons name="log-out-outline" size={24} color={Colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.primary,
  },
  backButton: {
    padding: 8,
    minWidth: 40,
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerRight: {
    width: 40,
  },
  avatarContainer: {
    alignItems: 'center',
    marginTop: -40,
    marginBottom: 24,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.white,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: Colors.white,
  },
  username: {
    fontSize: 16,
    color: Colors.gray,
    marginTop: 8,
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.black,
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.darkGray,
  },
  infoValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoValue: {
    fontSize: 14,
    color: Colors.black,
    marginRight: 8,
  },
  editContainer: {
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.black,
    backgroundColor: Colors.background,
    marginBottom: 12,
  },
  passwordInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 10,
    paddingHorizontal: 16,
    marginBottom: 10,
    backgroundColor: Colors.background,
  },
  passwordInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: Colors.black,
  },
  inputIcon: {
    marginRight: 12,
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.lightGray,
  },
  cancelButtonText: {
    color: Colors.darkGray,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: Colors.primary,
  },
  saveButtonText: {
    color: Colors.white,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FFE5E5',
  },
  logoutText: {
    color: Colors.error,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  version: {
    textAlign: 'center',
    color: Colors.gray,
    fontSize: 12,
    marginBottom: 20,
  },
});