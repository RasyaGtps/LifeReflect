import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '@/services/auth';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function EditProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) {
        const userData: User = JSON.parse(userStr);
        setName(userData.name);
        setEmail(userData.email);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Validation
    if (!name.trim()) {
      Alert.alert('Error', 'Nama tidak boleh kosong');
      return;
    }

    if (!email.trim()) {
      Alert.alert('Error', 'Email tidak boleh kosong');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Format email tidak valid');
      return;
    }

    // If changing password, validate
    if (newPassword || confirmPassword) {
      if (!currentPassword) {
        Alert.alert('Error', 'Masukkan password lama untuk mengubah password');
        return;
      }
      if (newPassword !== confirmPassword) {
        Alert.alert('Error', 'Password baru tidak cocok');
        return;
      }
      if (newPassword.length < 6) {
        Alert.alert('Error', 'Password baru minimal 6 karakter');
        return;
      }
    }

    try {
      setSaving(true);

      // TODO: Call update profile API when backend is ready
      // For now, just update local storage
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) {
        const userData: User = JSON.parse(userStr);
        userData.name = name;
        userData.email = email;
        await AsyncStorage.setItem('user', JSON.stringify(userData));
      }

      Alert.alert('Berhasil', 'Profile berhasil diperbarui!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', error.response?.data?.error || 'Gagal memperbarui profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#2FA4A9" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-white/20 items-center justify-center"
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-white" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
          Edit Profile
        </Text>
        <View className="w-10" />
      </View>

      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pt-6">
          {/* Profile Picture Section */}
          <View className="items-center mb-8">
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={48} color="#2FA4A9" />
              </View>
              <TouchableOpacity style={styles.editAvatarButton}>
                <Ionicons name="camera" size={16} color="white" />
              </TouchableOpacity>
            </View>
            <Text className="text-sm text-gray-500 mt-3" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
              Tap to change photo
            </Text>
          </View>

          {/* Form Section */}
          <View className="bg-white rounded-3xl p-6 mb-6 shadow-sm border border-gray-50">
            <Text className="text-base font-bold text-text mb-4" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
              Informasi Pribadi
            </Text>

            {/* Name Input */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-2" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                Nama Lengkap
              </Text>
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color="#9CA3AF" />
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Masukkan nama lengkap"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {/* Email Input */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-2" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                Email
              </Text>
              <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color="#9CA3AF" />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="email@example.com"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>
          </View>

          {/* Password Section */}
          <View className="bg-white rounded-3xl p-6 mb-6 shadow-sm border border-gray-50">
            <Text className="text-base font-bold text-text mb-2" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
              Ubah Password
            </Text>
            <Text className="text-xs text-gray-500 mb-4" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
              Kosongkan jika tidak ingin mengubah password
            </Text>

            {/* Current Password */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-2" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                Password Lama
              </Text>
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" />
                <TextInput
                  style={styles.input}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="Masukkan password lama"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry
                />
              </View>
            </View>

            {/* New Password */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-2" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                Password Baru
              </Text>
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" />
                <TextInput
                  style={styles.input}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Minimal 6 karakter"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry
                />
              </View>
            </View>

            {/* Confirm Password */}
            <View>
              <Text className="text-sm font-semibold text-gray-700 mb-2" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                Konfirmasi Password Baru
              </Text>
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" />
                <TextInput
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Ulangi password baru"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry
                />
              </View>
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity 
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.8}
          >
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="white" />
                <Text style={styles.saveButtonText}>
                  Simpan Perubahan
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#2FA4A9',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2FA4A9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#2E2E2E',
    fontFamily: 'PlusJakartaSans-Regular',
  },
  saveButton: {
    backgroundColor: '#2FA4A9',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#2FA4A9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'PlusJakartaSans-Bold',
  },
});
