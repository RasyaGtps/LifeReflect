import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Animated, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import BottomNav from '@/components/BottomNav';
import { Skeleton, SkeletonCircle } from '@/components/SkeletonLoader';
import HabitInputModal from '@/components/HabitInputModal';
import { habitsService, Habit } from '@/services/habits';
import { reflectionsService, Reflection } from '@/services/reflections';
import { mentorNotesService, MentorNote } from '@/services/mentor_notes';

export default function HomeScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const flameAnim = useRef(new Animated.Value(0)).current;
  const [loading, setLoading] = useState(true);
  
  // Data states
  const [todayHabit, setTodayHabit] = useState<Habit | null>(null);
  const [todayReflection, setTodayReflection] = useState<Reflection | null>(null);
  const [latestMentorNote, setLatestMentorNote] = useState<MentorNote | null>(null);
  const [streak, setStreak] = useState(0);
  const [completionRate, setCompletionRate] = useState(0);
  
  // Weekly progress states
  const [weeklyProgress, setWeeklyProgress] = useState({
    sleep: 0,
    activity: 0,
    screen: 0,
    reflection: 0,
  });
  
  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHabitType, setSelectedHabitType] = useState<'sleep' | 'activity' | 'screen' | 'reflection' | null>(null);
  
  useEffect(() => {
    loadData();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Flame flicker animation - subtle up and down movement
    Animated.loop(
      Animated.sequence([
        Animated.timing(flameAnim, {
          toValue: -3,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(flameAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Fetch data from backend
      const [habit, reflection, stats, allHabits, allReflections, mentorNote] = await Promise.all([
        habitsService.getTodayHabit(),
        reflectionsService.getTodayReflection(),
        habitsService.getHabitStats(),
        habitsService.getUserHabits(),
        reflectionsService.getUserReflections(),
        mentorNotesService.getLatestMentorNote().catch(() => null), // Don't fail if no mentor notes
      ]);
      
      setTodayHabit(habit);
      setTodayReflection(reflection);
      setLatestMentorNote(mentorNote);
      setStreak(stats.current_streak);
      setCompletionRate(stats.completion_rate);
      
      // Calculate weekly progress (last 7 days)
      const last7Days = allHabits.slice(0, 7);
      const last7Reflections = allReflections.slice(0, 7);
      
      // Sleep: count days with sleep data
      const sleepDays = last7Days.filter(h => h.sleep_hours != null).length;
      const sleepProgress = Math.round((sleepDays / 7) * 100);
      
      // Activity: count days with activity data
      const activityDays = last7Days.filter(h => h.activity_minutes != null).length;
      const activityProgress = Math.round((activityDays / 7) * 100);
      
      // Screen: count days with screen time data
      const screenDays = last7Days.filter(h => h.screen_time_minutes != null).length;
      const screenProgress = Math.round((screenDays / 7) * 100);
      
      // Reflection: count days with reflection
      const reflectionProgress = Math.round((last7Reflections.length / 7) * 100);
      
      setWeeklyProgress({
        sleep: sleepProgress,
        activity: activityProgress,
        screen: screenProgress,
        reflection: reflectionProgress,
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleHabit = (index: number) => {
    const habitTypes: ('sleep' | 'activity' | 'screen' | 'reflection')[] = ['sleep', 'activity', 'screen', 'reflection'];
    setSelectedHabitType(habitTypes[index]);
    setModalVisible(true);
  };

  const handleSaveHabit = async (value: number | string) => {
    if (!selectedHabitType) return;

    try {
      // Get today's date in Asia/Jakarta timezone (WIB) - SIMPLIFIED
      const formatter = new Intl.DateTimeFormat('en-CA', { 
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      const today = formatter.format(new Date()); // Returns YYYY-MM-DD

      if (selectedHabitType === 'reflection') {
        // Save reflection
        await reflectionsService.createReflection({
          date: today,
          mood: value as string,
          notes: '', // Empty notes for now
        });
        Alert.alert('Berhasil', 'Refleksi harian berhasil disimpan!');
      } else {
        // Prepare data - only send the field being updated
        const updatedData: any = {
          date: today,
        };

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

      // Refresh data
      await loadData();
    } catch (error: any) {
      console.error('Error saving habit:', error);
      Alert.alert('Error', error.response?.data?.error || 'Gagal menyimpan data');
    }
  };

  // Get current date in Asia/Jakarta timezone (WIB) - SIMPLIFIED
  const getTodayDateWIB = () => {
    // Use Intl API to get date in Asia/Jakarta timezone
    const formatter = new Intl.DateTimeFormat('en-CA', { 
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    return formatter.format(new Date()); // Returns YYYY-MM-DD
  };
  
  const currentDate = new Intl.DateTimeFormat('id-ID', { 
    timeZone: 'Asia/Jakarta',
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }).format(new Date());

  return (
    <View className="flex-1 bg-background">
      <Animated.ScrollView 
        className="flex-1" 
        contentContainerStyle={{ paddingBottom: 100 }}
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}
      >
        <View className="px-6 pt-14 pb-8 bg-gradient-to-b from-primary/5 to-transparent">
        <View className="mb-4">
          <Text className="font-bold text-text mb-1" style={{ fontFamily: 'PlusJakartaSans-Bold', fontSize: 44 }}>
            LifeReflect
          </Text>
          <Text className="text-xs text-gray-500 uppercase tracking-wide" style={{ fontFamily: 'PlusJakartaSans-Medium' }}>
            Build better habits, reflect mindfully
          </Text>
        </View>
        
        <View className="flex-row items-center mt-2">
          <View className="bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
            <Text className="text-xs text-gray-600 font-medium" style={{ fontFamily: 'PlusJakartaSans-Medium' }}>
              {currentDate}
            </Text>
          </View>
        </View>
      </View>

      {/* Content */}
      <View className="px-6 -mt-2">
        {loading ? (
          <>
            {/* Skeleton for Circular Progress Stats */}
            <View className="flex-row mb-6 gap-3">
              <View className="flex-1 bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
                <View className="items-center">
                  <SkeletonCircle size={80} />
                  <Skeleton width={60} height={16} style={{ marginTop: 12 }} />
                  <Skeleton width={80} height={12} style={{ marginTop: 4 }} />
                </View>
              </View>
              
              <View className="flex-1 bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
                <View className="items-center">
                  <SkeletonCircle size={80} />
                  <Skeleton width={40} height={24} style={{ marginTop: 12 }} />
                  <Skeleton width={80} height={12} style={{ marginTop: 4 }} />
                </View>
              </View>
            </View>

            {/* Skeleton for Habit Checklist */}
            <View className="bg-white rounded-3xl p-6 mb-6 shadow-sm border border-gray-50">
              <View className="flex-row items-center justify-between mb-5">
                <Skeleton width={150} height={20} />
                <Skeleton width={60} height={16} />
              </View>
              
              <View className="gap-3">
                {[1, 2, 3, 4].map((item) => (
                  <View key={item} className="flex-row items-center p-4 bg-gray-50 rounded-2xl">
                    <SkeletonCircle size={40} />
                    <View className="flex-1 ml-3">
                      <Skeleton width="60%" height={16} />
                      <Skeleton width="40%" height={12} style={{ marginTop: 6 }} />
                    </View>
                    <Skeleton width={60} height={24} borderRadius={12} />
                  </View>
                ))}
              </View>
            </View>

            {/* Skeleton for Weekly Progress */}
            <View className="bg-white rounded-3xl p-6 mb-6 shadow-sm border border-gray-50">
              <View className="flex-row items-center justify-between mb-5">
                <Skeleton width={150} height={20} />
                <SkeletonCircle size={20} />
              </View>
              
              <View className="flex-row justify-between">
                {[1, 2, 3, 4].map((item) => (
                  <View key={item} className="items-center">
                    <SkeletonCircle size={64} />
                    <SkeletonCircle size={32} style={{ marginTop: 8, marginBottom: 4 }} />
                    <Skeleton width={40} height={12} />
                  </View>
                ))}
              </View>
            </View>

            {/* Skeleton for Insight Card */}
            <View className="bg-white rounded-3xl p-6 mb-4 shadow-sm border border-gray-50">
              <View className="flex-row items-center mb-3">
                <SkeletonCircle size={40} />
                <View className="flex-1 ml-3">
                  <Skeleton width={120} height={16} />
                </View>
                <SkeletonCircle size={20} />
              </View>
              <Skeleton width="100%" height={14} />
              <Skeleton width="90%" height={14} style={{ marginTop: 6 }} />
            </View>

            {/* Skeleton for Mentor Notes */}
            <View className="bg-amber-50 rounded-3xl p-6 mb-6 shadow-sm border border-amber-100">
              <View className="flex-row items-center mb-3">
                <SkeletonCircle size={40} />
                <View className="flex-1 ml-3">
                  <Skeleton width={120} height={16} />
                  <Skeleton width={80} height={12} style={{ marginTop: 4 }} />
                </View>
                <Skeleton width={50} height={20} borderRadius={12} />
              </View>
              <Skeleton width="100%" height={14} />
              <Skeleton width="95%" height={14} style={{ marginTop: 6 }} />
              <Skeleton width="85%" height={14} style={{ marginTop: 6 }} />
            </View>

            {/* Skeleton for Buttons */}
            <View className="gap-3 mb-6">
              <Skeleton width="100%" height={80} borderRadius={16} />
              <View className="flex-row gap-3">
                <Skeleton width="48%" height={56} borderRadius={16} />
                <Skeleton width="48%" height={56} borderRadius={16} />
              </View>
            </View>
          </>
        ) : (
          <>
        {/* Circular Progress Stats */}
        <View className="flex-row mb-6 gap-3">
          <View className="flex-1 bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
            <View className="items-center">
              <View style={styles.circularProgress}>
                <View style={[styles.circularProgressInner, { borderColor: '#2FA4A9' }]}>
                  <View className="flex-row items-baseline">
                    <Text className="text-3xl font-bold text-primary" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                      {(() => {
                        const completed = [
                          todayHabit?.sleep_hours != null && todayHabit?.sleep_hours !== undefined,
                          todayHabit?.activity_minutes != null && todayHabit?.activity_minutes !== undefined,
                          todayHabit?.screen_time_minutes != null && todayHabit?.screen_time_minutes !== undefined,
                          todayReflection?.mood != null && todayReflection?.mood !== undefined
                        ].filter(Boolean).length;
                        return Math.round((completed / 4) * 100);
                      })()}
                    </Text>
                    <Text className="text-lg text-primary ml-1" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                      %
                    </Text>
                  </View>
                </View>
              </View>
              <Text className="text-sm font-semibold text-gray-700 mt-3" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                Hari Ini
              </Text>
              <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                {(() => {
                  const completed = [
                    todayHabit?.sleep_hours != null && todayHabit?.sleep_hours !== undefined,
                    todayHabit?.activity_minutes != null && todayHabit?.activity_minutes !== undefined,
                    todayHabit?.screen_time_minutes != null && todayHabit?.screen_time_minutes !== undefined,
                    todayReflection?.mood != null && todayReflection?.mood !== undefined
                  ].filter(Boolean).length;
                  return `${completed} dari 4 selesai`;
                })()}
              </Text>
            </View>
          </View>
          
          <View className="flex-1 bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
            <View className="items-center">
              <View style={styles.circularProgress}>
                <View style={[styles.circularProgressInner, { borderColor: '#FF6B6B' }]}>
                  <Animated.View style={{ transform: [{ translateY: flameAnim }] }}>
                    <Ionicons name="flame" size={28} color="#FF6B6B" />
                  </Animated.View>
                </View>
              </View>
              <Text className="text-2xl font-bold text-text mt-3" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                {streak}
              </Text>
              <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                hari beruntun
              </Text>
            </View>
          </View>
        </View>

        {/* Habit Checklist - System Provided */}
        <View className="bg-white rounded-3xl p-6 mb-6 shadow-sm border border-gray-50">
          <View className="flex-row items-center justify-between mb-5">
            <Text className="text-xl font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
              Kebiasaan Hari Ini
            </Text>
            <Text className="text-sm text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Medium' }}>
              {todayHabit ? '4/4' : '0/4'} Tercatat
            </Text>
          </View>
          
          <View className="gap-3">
            {/* Sleep Habit */}
            <TouchableOpacity 
              onPress={() => toggleHabit(0)}
              activeOpacity={0.7}
              className={`rounded-2xl p-4 border ${todayHabit?.sleep_hours ? 'bg-teal-50 border-teal-200' : 'bg-white border-gray-100'}`}
            >
              <View className="flex-row items-center flex-1">
                <View className="w-10 h-10 rounded-xl bg-primary/10 items-center justify-center mr-3">
                  <Ionicons name="moon" size={20} color="#2FA4A9" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-text mb-0.5" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                    Tidur 7-8 jam
                  </Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                    {todayHabit?.sleep_hours ? `${todayHabit.sleep_hours} jam tercatat` : 'Belum input data'}
                  </Text>
                </View>
                {todayHabit?.sleep_hours ? (
                  <View className="bg-green-100 px-3 py-1 rounded-full">
                    <Text className="text-xs font-semibold text-green-700" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                      Tercatat
                    </Text>
                  </View>
                ) : (
                  <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
                )}
              </View>
            </TouchableOpacity>

            {/* Activity Habit */}
            <TouchableOpacity 
              onPress={() => toggleHabit(1)}
              activeOpacity={0.7}
              className={`rounded-2xl p-4 border ${todayHabit?.activity_minutes ? 'bg-teal-50 border-teal-200' : 'bg-white border-gray-100'}`}
            >
              <View className="flex-row items-center flex-1">
                <View className="w-10 h-10 rounded-xl bg-secondary/10 items-center justify-center mr-3">
                  <Ionicons name="walk" size={20} color="#5B8DEF" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-text mb-0.5" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                    Olahraga 30 menit
                  </Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                    {todayHabit?.activity_minutes ? `${todayHabit.activity_minutes} menit tercatat` : 'Belum input data'}
                  </Text>
                </View>
                {todayHabit?.activity_minutes ? (
                  <View className="bg-green-100 px-3 py-1 rounded-full">
                    <Text className="text-xs font-semibold text-green-700" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                      Tercatat
                    </Text>
                  </View>
                ) : (
                  <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
                )}
              </View>
            </TouchableOpacity>

            {/* Screen Time Habit */}
            <TouchableOpacity 
              onPress={() => toggleHabit(2)}
              activeOpacity={0.7}
              className={`rounded-2xl p-4 border ${todayHabit?.screen_time_minutes ? 'bg-teal-50 border-teal-200' : 'bg-white border-gray-100'}`}
            >
              <View className="flex-row items-center flex-1">
                <View className="w-10 h-10 rounded-xl bg-orange-100 items-center justify-center mr-3">
                  <Ionicons name="phone-portrait" size={20} color="#x" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-text mb-0.5" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                    Batasi layar &lt; 3 jam
                  </Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                    {todayHabit?.screen_time_minutes ? `${(todayHabit.screen_time_minutes / 60).toFixed(1)} jam tercatat` : 'Belum input data'}
                  </Text>
                </View>
                {todayHabit?.screen_time_minutes ? (
                  <View className="bg-green-100 px-3 py-1 rounded-full">
                    <Text className="text-xs font-semibold text-green-700" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                      Tercatat
                    </Text>
                  </View>
                ) : (
                  <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
                )}
              </View>
            </TouchableOpacity>

            {/* Mood/Reflection Habit */}
            <TouchableOpacity 
              onPress={() => toggleHabit(3)}
              activeOpacity={0.7}
              className={`rounded-2xl p-4 border ${todayReflection?.mood ? 'bg-teal-50 border-teal-200' : 'bg-white border-gray-100'}`}
            >
              <View className="flex-row items-center flex-1">
                <View className="w-10 h-10 rounded-xl bg-purple-100 items-center justify-center mr-3">
                  <Ionicons name="heart" size={20} color="#A855F7" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-text mb-0.5" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                    Refleksi harian
                  </Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                    {todayReflection ? `Mood: ${todayReflection.mood}` : 'Belum input data'}
                  </Text>
                </View>
                {todayReflection ? (
                  <View className="bg-green-100 px-3 py-1 rounded-full">
                    <Text className="text-xs font-semibold text-green-700" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                      Tercatat
                    </Text>
                  </View>
                ) : (
                  <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
                )}
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Weekly Progress - Circular Charts */}
        <View className="bg-white rounded-3xl p-6 mb-6 shadow-sm border border-gray-50">
          <View className="flex-row items-center justify-between mb-5">
            <Text className="text-xl font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
              Progress Minggu Ini
            </Text>
            <TouchableOpacity>
              <Ionicons name="chevron-forward" size={20} color="#2FA4A9" />
            </TouchableOpacity>
          </View>
          
          <View className="flex-row justify-between">
            <View className="items-center">
              <View style={styles.smallCircularProgress}>
                <View style={[styles.smallCircularProgressInner, { borderColor: '#2FA4A9' }]}>
                  <Text className="text-lg font-bold text-primary" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    {weeklyProgress.sleep}
                  </Text>
                </View>
              </View>
              <View className="w-8 h-8 rounded-lg bg-primary/10 items-center justify-center mt-2 mb-1">
                <Ionicons name="moon" size={16} color="#2FA4A9" />
              </View>
              <Text className="text-xs text-gray-600 font-medium" style={{ fontFamily: 'PlusJakartaSans-Medium' }}>
                Tidur
              </Text>
            </View>

            <View className="items-center">
              <View style={styles.smallCircularProgress}>
                <View style={[styles.smallCircularProgressInner, { borderColor: '#5B8DEF' }]}>
                  <Text className="text-lg font-bold text-secondary" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    {weeklyProgress.activity}
                  </Text>
                </View>
              </View>
              <View className="w-8 h-8 rounded-lg bg-secondary/10 items-center justify-center mt-2 mb-1">
                <Ionicons name="walk" size={16} color="#5B8DEF" />
              </View>
              <Text className="text-xs text-gray-600 font-medium" style={{ fontFamily: 'PlusJakartaSans-Medium' }}>
                Olahraga
              </Text>
            </View>

            <View className="items-center">
              <View style={styles.smallCircularProgress}>
                <View style={[styles.smallCircularProgressInner, { borderColor: '#F97316' }]}>
                  <Text className="text-lg font-bold text-orange-500" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    {weeklyProgress.screen}
                  </Text>
                </View>
              </View>
              <View className="w-8 h-8 rounded-lg bg-orange-100 items-center justify-center mt-2 mb-1">
                <Ionicons name="phone-portrait" size={16} color="#F97316" />
              </View>
              <Text className="text-xs text-gray-600 font-medium" style={{ fontFamily: 'PlusJakartaSans-Medium' }}>
                Layar
              </Text>
            </View>

            <View className="items-center">
              <View style={styles.smallCircularProgress}>
                <View style={[styles.smallCircularProgressInner, { borderColor: '#A855F7' }]}>
                  <Text className="text-lg font-bold text-purple-500" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    {weeklyProgress.reflection}
                  </Text>
                </View>
              </View>
              <View className="w-8 h-8 rounded-lg bg-purple-100 items-center justify-center mt-2 mb-1">
                <Ionicons name="heart" size={16} color="#A855F7" />
              </View>
              <Text className="text-xs text-gray-600 font-medium" style={{ fontFamily: 'PlusJakartaSans-Medium' }}>
                Refleksi
              </Text>
            </View>
          </View>
        </View>

        {/* AI Insight Card - Coming Soon */}
        <View className="bg-white rounded-3xl p-5 mb-4 shadow-sm border border-gray-50 opacity-60">
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 rounded-xl bg-primary/20 items-center justify-center mr-3">
              <Ionicons name="sparkles" size={20} color="#2FA4A9" />
            </View>
            <View className="flex-1">
              <View className="flex-row items-center">
                <Text className="text-sm font-bold text-primary mr-2" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                  Insight untuk Kamu
                </Text>
                <View className="bg-primary/20 px-2 py-0.5 rounded-full">
                  <Text className="text-xs font-semibold text-primary" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                    AI
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View className="items-center py-4">
            <Text className="text-base font-semibold text-gray-400" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
              Coming Soon
            </Text>
            <Text className="text-xs text-gray-400 mt-1" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
              Fitur AI sedang dalam pengembangan
            </Text>
          </View>
        </View>

        {/* Mentor Notes Card - Warm & Personal */}
        {latestMentorNote ? (
          <View className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-5 mb-6 shadow-sm border border-amber-100">
            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 rounded-xl bg-amber-200 items-center justify-center mr-3">
                <Ionicons name="person-circle" size={22} color="#D97706" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-amber-900 mb-0.5" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                  Pesan dari Mentor
                </Text>
                <Text className="text-xs text-amber-700" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                  {latestMentorNote.mentor?.name || 'Mentor'}
                </Text>
              </View>
              <View className="bg-amber-200 px-2 py-0.5 rounded-full">
                <Text className="text-xs font-semibold text-amber-800" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                  {new Date(latestMentorNote.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                </Text>
              </View>
            </View>
            <Text className="text-sm text-amber-900 leading-6" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
              {latestMentorNote.note}
            </Text>
          </View>
        ) : (
          <View className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-5 mb-6 shadow-sm border border-amber-100">
            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 rounded-xl bg-amber-200 items-center justify-center mr-3">
                <Ionicons name="person-circle" size={22} color="#D97706" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-amber-900 mb-0.5" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                  Pesan dari Mentor
                </Text>
                <Text className="text-xs text-amber-700" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                  Mentor Kamu
                </Text>
              </View>
              <View className="bg-amber-200 px-2 py-0.5 rounded-full">
                <Text className="text-xs font-semibold text-amber-800" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                  Hari ini
                </Text>
              </View>
            </View>
            <Text className="text-sm text-amber-900 leading-6" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
              Kamu kelihatan kelelahan akhir-akhir ini. Coba atur ulang jam istirahatmu, ya. Jangan lupa untuk tetap konsisten dengan olahraga ringan setiap hari! 💪
            </Text>
          </View>
        )}

        {/* Bottom Spacing */}
        <View className="h-8" />
        </>
        )}
      </View>
      </Animated.ScrollView>

      {/* Bottom Navigation */}
      <BottomNav 
        activeRoute="home" 
        onQuickAdd={(type) => {
          setSelectedHabitType(type);
          setModalVisible(true);
        }}
      />

      {/* Habit Input Modal */}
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
    </View>
  );
}

const styles = StyleSheet.create({
  circularProgress: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularProgressInner: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  smallCircularProgress: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallCircularProgressInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  primaryButton: {
    backgroundColor: '#2FA4A9',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  buttonTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  buttonSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
  },
});
