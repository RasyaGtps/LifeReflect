import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BottomNav from '@/components/BottomNav';
import HabitInputModal from '@/components/HabitInputModal';
import AboutModal from '@/components/AboutModal';
import { Skeleton, SkeletonCircle } from '@/components/SkeletonLoader';
import { authService } from '@/services/auth';
import { habitsService, Habit } from '@/services/habits';
import { reflectionsService, Reflection } from '@/services/reflections';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at?: string;
}

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [daysActive, setDaysActive] = useState(0);
  const [completionRate, setCompletionRate] = useState(0);
  const [loading, setLoading] = useState(true);

  // Quick add modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHabitType, setSelectedHabitType] = useState<'sleep' | 'activity' | 'screen' | 'reflection' | null>(null);
  const [todayHabit, setTodayHabit] = useState<Habit | null>(null);
  const [todayReflection, setTodayReflection] = useState<Reflection | null>(null);
  
  // About modal state
  const [aboutModalVisible, setAboutModalVisible] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      // First load from AsyncStorage (fast)
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) {
        const userData = JSON.parse(userStr);
        setUser(userData);
        
        // Calculate days active from created_at
        if (userData.created_at) {
          const createdDate = new Date(userData.created_at);
          const today = new Date();
          const diffTime = Math.abs(today.getTime() - createdDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          setDaysActive(diffDays);
        }
      }

      // Then fetch fresh data from backend
      try {
        const [freshUserData, todayHabitData, todayReflectionData, habitStats] = await Promise.all([
          authService.me(),
          habitsService.getTodayHabit(),
          reflectionsService.getTodayReflection(),
          habitsService.getHabitStats(),
        ]);
        
        setUser(freshUserData);
        setTodayHabit(todayHabitData);
        setTodayReflection(todayReflectionData);
        setCompletionRate(habitStats.completion_rate);
        
        // Update AsyncStorage with fresh data
        await AsyncStorage.setItem('user', JSON.stringify(freshUserData));
        
        // Recalculate days active
        if (freshUserData.created_at) {
          const createdDate = new Date(freshUserData.created_at);
          const today = new Date();
          const diffTime = Math.abs(today.getTime() - createdDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          setDaysActive(diffDays);
        }
      } catch (error) {
        console.error('Error fetching fresh user data:', error);
        // Keep using cached data if fetch fails
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setTimeout(() => setLoading(false), 1000);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('user');
            router.replace('/login');
          },
        },
      ]
    );
  };

  const handleSaveHabit = async (value: number | string) => {
    if (!selectedHabitType) return;

    try {
      const formatter = new Intl.DateTimeFormat('en-CA', { 
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      const today = formatter.format(new Date());

      if (selectedHabitType === 'reflection') {
        await reflectionsService.createReflection({
          date: today,
          mood: value as string,
          notes: '',
        });
        Alert.alert('Berhasil', 'Refleksi harian berhasil disimpan!');
      } else {
        const updatedData: any = { date: today };

        if (selectedHabitType === 'sleep') {
          updatedData.sleep_hours = value as number;
        } else if (selectedHabitType === 'activity') {
          updatedData.activity_minutes = value as number;
        } else if (selectedHabitType === 'screen') {
          updatedData.screen_time_minutes = Math.round((value as number) * 60);
        }

        await habitsService.createHabit(updatedData);
        Alert.alert('Berhasil', 'Data kebiasaan berhasil disimpan!');
      }

      await loadUser();
    } catch (error: any) {
      console.error('Error saving habit:', error);
      Alert.alert('Error', error.response?.data?.error || 'Gagal menyimpan data');
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return { bg: '#FEF3C7', text: '#92400E', icon: 'shield-checkmark' };
      case 'mentor':
        return { bg: '#DBEAFE', text: '#1E40AF', icon: 'school' };
      case 'manager':
        return { bg: '#E9D5FF', text: '#6B21A8', icon: 'briefcase' };
      default:
        return { bg: '#D1FAE5', text: '#065F46', icon: 'person' };
    }
  };

  const roleColors = user ? getRoleBadgeColor(user.role) : getRoleBadgeColor('user');

  return (
    <View className="flex-1 bg-background">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View className="flex-row items-center justify-center mb-6">
            <Text className="text-lg font-semibold text-white">Profile</Text>
          </View>

          {/* Profile Avatar */}
          <View className="items-center">
            {loading ? (
              <>
                <SkeletonCircle size={100} style={{ backgroundColor: 'rgba(255, 255, 255, 0.3)' }} />
                <Skeleton width={150} height={24} style={{ marginTop: 16, backgroundColor: 'rgba(255, 255, 255, 0.3)' }} />
                <Skeleton width={200} height={14} style={{ marginTop: 8, backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />
                <Skeleton width={80} height={28} borderRadius={12} style={{ marginTop: 16, backgroundColor: 'rgba(255, 255, 255, 0.3)' }} />
              </>
            ) : (
              <>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={48} color="#2FA4A9" />
              </View>
              <View style={styles.avatarBadge}>
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              </View>
            </View>
            
            <Text className="text-2xl font-bold text-white mt-4">
              {user?.name || 'Loading...'}
            </Text>
            <Text className="text-sm text-white/80 mt-1 mb-4">
              {user?.email || ''}
            </Text>

            {/* Role Badge */}
            <View 
              style={[styles.roleBadge, { backgroundColor: roleColors.bg }]}
              className="mt-6"
            >
              <Ionicons name={roleColors.icon as any} size={16} color={roleColors.text} />
              <Text style={[styles.roleText, { color: roleColors.text }]}>
                {user?.role?.toUpperCase() || 'USER'}
              </Text>
            </View>
            </>
            )}
          </View>
        </View>

        {/* Stats Cards */}
        <View className="px-6 mt-6">
          {loading ? (
            <>
              <View className="flex-row gap-3 mb-6">
                <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
                  <Skeleton width={60} height={16} style={{ marginBottom: 8 }} />
                  <Skeleton width={40} height={28} style={{ marginBottom: 4 }} />
                  <Skeleton width={70} height={12} />
                </View>
                <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
                  <Skeleton width={60} height={16} style={{ marginBottom: 8 }} />
                  <Skeleton width={40} height={28} style={{ marginBottom: 4 }} />
                  <Skeleton width={70} height={12} />
                </View>
              </View>

              {/* Skeleton Menu Items */}
              <View className="bg-white rounded-3xl p-4 mb-6 shadow-sm border border-gray-50">
                <View style={styles.menuItem}>
                  <View className="flex-row items-center flex-1">
                    <SkeletonCircle size={40} />
                    <Skeleton width={120} height={16} style={{ marginLeft: 12 }} />
                  </View>
                  <SkeletonCircle size={20} />
                </View>
                <View style={styles.divider} />
                <View style={styles.menuItem}>
                  <View className="flex-row items-center flex-1">
                    <SkeletonCircle size={40} />
                    <Skeleton width={100} height={16} style={{ marginLeft: 12 }} />
                  </View>
                  <SkeletonCircle size={20} />
                </View>
              </View>

              {/* Skeleton Logout Button */}
              <Skeleton width="100%" height={56} borderRadius={16} />
            </>
          ) : (
            <>
          <View className="flex-row gap-3 mb-6">
            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View className="flex-row items-center justify-between mb-2">
                <Ionicons name="calendar" size={20} color="#2FA4A9" />
              </View>
              <Text className="text-2xl font-bold text-text">{daysActive}</Text>
              <Text className="text-xs text-gray-500">Days Active</Text>
            </View>

            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View className="flex-row items-center justify-between mb-2">
                <Ionicons name="trophy" size={20} color="#FFD93D" />
              </View>
              <Text className="text-2xl font-bold text-text">{completionRate}%</Text>
              <Text className="text-xs text-gray-500">Completion</Text>
            </View>
          </View>

          {/* Menu Items */}
          <View className="bg-white rounded-3xl p-4 mb-6 shadow-sm border border-gray-50">
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => router.push('/edit-profile')}
            >
              <View style={styles.menuItemContent}>
                <View style={[styles.menuIcon, { backgroundColor: '#E6F7F8' }]}>
                  <Ionicons name="person-outline" size={20} color="#2FA4A9" />
                </View>
                <Text style={styles.menuItemText}>
                  Edit Profile
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => setAboutModalVisible(true)}
            >
              <View style={styles.menuItemContent}>
                <View style={[styles.menuIcon, { backgroundColor: '#F3F4F6' }]}>
                  <Ionicons name="information-circle-outline" size={20} color="#6B7280" />
                </View>
                <Text style={styles.menuItemText}>
                  About LifeReflect
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          {/* Logout Button */}
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          {/* Version */}
          <Text className="text-center text-xs text-gray-400 mt-4 mb-4">
            Version 1.0.0
          </Text>
          </>
          )}
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <BottomNav 
        activeRoute="profile"
        onQuickAdd={(type) => {
          setSelectedHabitType(type);
          setModalVisible(true);
        }}
      />

      {/* Quick Add Modal */}
      <HabitInputModal
        visible={modalVisible}
        habitType={selectedHabitType}
        currentValue={
          selectedHabitType === 'sleep' ? todayHabit?.sleep_hours :
          selectedHabitType === 'activity' ? todayHabit?.activity_minutes :
          selectedHabitType === 'screen' ? (todayHabit?.screen_time_minutes ? todayHabit.screen_time_minutes / 60 : undefined) :
          selectedHabitType === 'reflection' ? todayReflection?.mood :
          undefined
        }
        onClose={() => {
          setModalVisible(false);
          setSelectedHabitType(null);
        }}
        onSave={handleSaveHabit}
      />

      {/* About Modal */}
      <AboutModal
        visible={aboutModalVisible}
        onClose={() => setAboutModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#2FA4A9',
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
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
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 2,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E2E2E',
    marginLeft: 16,
    fontFamily: 'PlusJakartaSans-SemiBold',
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 4,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#FEE2E2',
    gap: 8,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
