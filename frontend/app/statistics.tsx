import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import BottomNav from '@/components/BottomNav';
import HabitInputModal from '@/components/HabitInputModal';
import { Skeleton } from '@/components/SkeletonLoader';
import { habitsService, Habit } from '@/services/habits';
import { reflectionsService, Reflection } from '@/services/reflections';

interface WeeklyData {
  day: string;
  date: string;
  sleep: number;
  activity: number;
  screen: number;
  mood: number;
}

export default function StatisticsScreen() {
  const router = useRouter();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month'>('week');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [stats, setStats] = useState({
    streak: 0,
    consistency: 0,
    totalDays: 0,
    achievements: 0,
  });

  // Quick add modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHabitType, setSelectedHabitType] = useState<'sleep' | 'activity' | 'screen' | 'reflection' | null>(null);
  const [todayHabit, setTodayHabit] = useState<Habit | null>(null);
  const [todayReflection, setTodayReflection] = useState<Reflection | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Fetch data from backend
      const [habits, reflections, habitStats, todayHabitData, todayReflectionData] = await Promise.all([
        habitsService.getUserHabits(),
        reflectionsService.getUserReflections(),
        habitsService.getHabitStats(),
        habitsService.getTodayHabit(),
        reflectionsService.getTodayReflection(),
      ]);

      setTodayHabit(todayHabitData);
      setTodayReflection(todayReflectionData);

      // Calculate stats
      setStats({
        streak: habitStats.current_streak,
        consistency: habitStats.completion_rate,
        totalDays: habits.length,
        achievements: habits.filter(h => 
          h.sleep_hours && h.activity_minutes && h.screen_time_minutes
        ).length,
      });

      // Process last 7 days data
      const last7Days = getLast7Days();
      const processedData: WeeklyData[] = last7Days.map(dateInfo => {
        const habit = habits.find(h => h.date.startsWith(dateInfo.date));
        const reflection = reflections.find(r => r.date.startsWith(dateInfo.date));
        
        return {
          day: dateInfo.day,
          date: dateInfo.date,
          sleep: habit?.sleep_hours || 0,
          activity: habit?.activity_minutes || 0,
          screen: habit?.screen_time_minutes ? habit.screen_time_minutes / 60 : 0,
          mood: reflection?.mood ? getMoodValue(reflection.mood) : 0,
        };
      });

      setWeeklyData(processedData);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLast7Days = () => {
    const days = [];
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      
      days.push({
        day: dayNames[date.getDay()],
        date: formatter.format(date),
      });
    }
    
    return days;
  };

  const getMoodValue = (mood: string): number => {
    const moodMap: { [key: string]: number } = {
      'Sangat Buruk': 1,
      'Buruk': 2,
      'Biasa': 3,
      'Baik': 4,
      'Sangat Baik': 5,
    };
    return moodMap[mood] || 0;
  };

  const getProgressColor = (percentage: number): string => {
    if (percentage >= 80) return '#10B981'; // Green - Excellent
    if (percentage >= 60) return '#2FA4A9'; // Teal - Good
    if (percentage >= 40) return '#F59E0B'; // Yellow - Fair
    return '#EF4444'; // Red - Poor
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

      await loadData();
    } catch (error: any) {
      console.error('Error saving habit:', error);
      Alert.alert('Error', error.response?.data?.error || 'Gagal menyimpan data');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const maxSleep = 10;
  const maxActivity = 120;

  // Get total days based on selected period
  const getTotalDays = () => {
    if (selectedPeriod === 'week') {
      return 7;
    } else {
      // Get days in current month
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      return new Date(year, month + 1, 0).getDate(); // Last day of month = total days
    }
  };

  const totalDays = getTotalDays();

  // Calculate averages
  const avgSleep = weeklyData.length > 0 
    ? (weeklyData.reduce((sum, d) => sum + d.sleep, 0) / weeklyData.filter(d => d.sleep > 0).length || 0).toFixed(1)
    : '0';
  const avgActivity = weeklyData.length > 0
    ? Math.round(weeklyData.reduce((sum, d) => sum + d.activity, 0) / weeklyData.filter(d => d.activity > 0).length || 0)
    : 0;

  // Calculate progress percentages based on selected period
  const sleepProgress = weeklyData.filter(d => d.sleep >= 7 && d.sleep <= 8).length;
  const activityProgress = weeklyData.filter(d => d.activity >= 30).length;
  const screenProgress = weeklyData.filter(d => d.screen > 0 && d.screen <= 3).length;
  const reflectionProgress = weeklyData.filter(d => d.mood > 0).length;

  return (
    <View className="flex-1 bg-background">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2FA4A9']} />
        }
      >
        {/* Header */}
        <View className="px-6 pt-14 pb-6 bg-white">
          <Text className="font-bold text-text mb-2" style={{ fontFamily: 'PlusJakartaSans-Bold', fontSize: 36 }}>
            Statistik
          </Text>
          <Text className="text-base text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
            Pantau perkembangan kebiasaanmu
          </Text>
        </View>

        {/* Period Selector */}
        <View className="px-6 py-4">
          {loading ? (
            <Skeleton key="period-skeleton" width="100%" height={48} borderRadius={16} />
          ) : (
          <View key="period-content" className="flex-row bg-white rounded-2xl p-1 shadow-sm border border-gray-100">
            <TouchableOpacity
              onPress={() => setSelectedPeriod('week')}
              style={[
                styles.periodButton,
                selectedPeriod === 'week' && styles.periodButtonActive,
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.periodText,
                  selectedPeriod === 'week' && styles.periodTextActive,
                ]}
              >
                Minggu Ini
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSelectedPeriod('month')}
              style={[
                styles.periodButton,
                selectedPeriod === 'month' && styles.periodButtonActive,
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.periodText,
                  selectedPeriod === 'month' && styles.periodTextActive,
                ]}
              >
                Bulan Ini
              </Text>
            </TouchableOpacity>
          </View>
          )}
        </View>

        <View className="px-6 mb-6">
          {loading ? (
            <View key="overview-skeleton">
              <View className="flex-row gap-3 mb-3">
                <View className="flex-1">
                  <Skeleton width="100%" height={100} borderRadius={16} />
                </View>
                <View className="flex-1">
                  <Skeleton width="100%" height={100} borderRadius={16} />
                </View>
              </View>
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Skeleton width="100%" height={100} borderRadius={16} />
                </View>
                <View className="flex-1">
                  <Skeleton width="100%" height={100} borderRadius={16} />
                </View>
              </View>
            </View>
          ) : (
            <View key="overview-content">
          <View className="flex-row gap-3 mb-3">
            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View className="flex-row items-center mb-2">
                <View style={[styles.iconBadge, { backgroundColor: '#E6F7F8' }]}>
                  <Ionicons name="flame" size={16} color="#FF6B6B" />
                </View>
                <Text className="text-xs text-gray-500 ml-2" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                  Streak
                </Text>
              </View>
              <Text className="text-2xl font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                {stats.streak}
              </Text>
              <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                hari beruntun
              </Text>
            </View>

            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View className="flex-row items-center mb-2">
                <View style={[styles.iconBadge, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="checkmark-circle" size={16} color="#F59E0B" />
                </View>
                <Text className="text-xs text-gray-500 ml-2" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                  Konsistensi
                </Text>
              </View>
              <Text className="text-2xl font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                {stats.consistency}%
              </Text>
              <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                minggu ini
              </Text>
            </View>
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View className="flex-row items-center mb-2">
                <View style={[styles.iconBadge, { backgroundColor: '#DBEAFE' }]}>
                  <Ionicons name="calendar" size={16} color="#5B8DEF" />
                </View>
                <Text className="text-xs text-gray-500 ml-2" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                  Total Hari
                </Text>
              </View>
              <Text className="text-2xl font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                {stats.totalDays}
              </Text>
              <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                hari aktif
              </Text>
            </View>

            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View className="flex-row items-center mb-2">
                <View style={[styles.iconBadge, { backgroundColor: '#E9D5FF' }]}>
                  <Ionicons name="trophy" size={16} color="#A855F7" />
                </View>
                <Text className="text-xs text-gray-500 ml-2" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                  Pencapaian
                </Text>
              </View>
              <Text className="text-2xl font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                {stats.achievements}
              </Text>
              <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                target tercapai
              </Text>
            </View>
          </View>
          </View>
          )}
        </View>

        <View className="px-6 mb-6">
          {loading ? (
            <Skeleton key="sleep-skeleton" width="100%" height={280} borderRadius={24} />
          ) : (
          <View key="sleep-content" className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <View style={[styles.iconBadge, { backgroundColor: '#E6F7F8' }]}>
                  <Ionicons name="moon" size={20} color="#2FA4A9" />
                </View>
                <View className="ml-3">
                  <Text className="text-base font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    Pola Tidur
                  </Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                    Rata-rata {avgSleep} jam/hari
                  </Text>
                </View>
              </View>
            </View>

            <View className="flex-row items-end justify-between h-40 mb-2">
              {weeklyData.map((data, index) => {
                // Limit max height to 80% so bars don't reach the header text
                const barHeight = data.sleep > 0 ? Math.min((data.sleep / maxSleep) * 80, 80) : 0;
                const isGood = data.sleep >= 7 && data.sleep <= 8;
                return (
                  <View key={index} className="flex-1 items-center">
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${Math.max(barHeight, data.sleep > 0 ? 8 : 3)}%`,
                          backgroundColor: data.sleep === 0 ? '#E5E7EB' : (isGood ? '#2FA4A9' : '#9CA3AF'),
                        },
                      ]}
                    />
                    <Text className="text-xs font-semibold text-gray-700 mt-1" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                      {data.sleep > 0 ? `${data.sleep}` : '-'}
                    </Text>
                    <Text className="text-xs text-gray-500 mt-1" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                      {data.day}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
          )}
        </View>

        <View className="px-6 mb-6">
          {loading ? (
            <Skeleton key="activity-skeleton" width="100%" height={280} borderRadius={24} />
          ) : (
          <View key="activity-content" className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <View style={[styles.iconBadge, { backgroundColor: '#EBF2FE' }]}>
                  <Ionicons name="walk" size={20} color="#5B8DEF" />
                </View>
                <View className="ml-3">
                  <Text className="text-base font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    Aktivitas Fisik
                  </Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                    Rata-rata {avgActivity} menit/hari
                  </Text>
                </View>
              </View>
            </View>

            <View className="flex-row items-end justify-between h-40 mb-2">
              {weeklyData.map((data, index) => {
                // Limit max height to 80% so bars don't reach the header text
                const barHeight = data.activity > 0 ? Math.min((data.activity / maxActivity) * 80, 80) : 0;
                const isGood = data.activity >= 30;
                return (
                  <View key={index} className="flex-1 items-center">
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${Math.max(barHeight, data.activity > 0 ? 8 : 3)}%`,
                          backgroundColor: data.activity === 0 ? '#E5E7EB' : (isGood ? '#5B8DEF' : '#9CA3AF'),
                        },
                      ]}
                    />
                    <Text className="text-xs font-semibold text-gray-700 mt-1" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                      {data.activity > 0 ? `${data.activity}` : '-'}
                    </Text>
                    <Text className="text-xs text-gray-500 mt-1" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                      {data.day}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
          )}
        </View>

        <View style={styles.progressSection}>
          <Text style={styles.progressTitle}>
            Progress Kebiasaan
          </Text>
          
          {loading ? (
            <View key="progress-skeleton">
              <Skeleton width="100%" height={100} borderRadius={24} style={{ marginBottom: 12 }} />
              <Skeleton width="100%" height={100} borderRadius={24} style={{ marginBottom: 12 }} />
              <Skeleton width="100%" height={100} borderRadius={24} style={{ marginBottom: 12 }} />
              <Skeleton width="100%" height={100} borderRadius={24} />
            </View>
          ) : (
            <View key="progress-content">
          <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 mb-3">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center flex-1">
                <View style={[styles.iconBadge, { backgroundColor: '#E6F7F8' }]}>
                  <Ionicons name="moon" size={20} color="#2FA4A9" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    Tidur Teratur
                  </Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                    {sleepProgress} dari {totalDays} hari tercapai
                  </Text>
                </View>
              </View>
              <Text className="text-lg font-bold" style={{ color: getProgressColor(Math.round((sleepProgress / totalDays) * 100)), fontFamily: 'PlusJakartaSans-Bold' }}>
                {Math.round((sleepProgress / totalDays) * 100)}%
              </Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFill, { 
                width: `${(sleepProgress / totalDays) * 100}%`, 
                backgroundColor: getProgressColor(Math.round((sleepProgress / totalDays) * 100))
              }]} />
            </View>
          </View>

          <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 mb-3">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center flex-1">
                <View style={[styles.iconBadge, { backgroundColor: '#EBF2FE' }]}>
                  <Ionicons name="walk" size={20} color="#5B8DEF" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    Olahraga Rutin
                  </Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                    {activityProgress} dari {totalDays} hari tercapai
                  </Text>
                </View>
              </View>
              <Text className="text-lg font-bold" style={{ color: getProgressColor(Math.round((activityProgress / totalDays) * 100)), fontFamily: 'PlusJakartaSans-Bold' }}>
                {Math.round((activityProgress / totalDays) * 100)}%
              </Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFill, { 
                width: `${(activityProgress / totalDays) * 100}%`, 
                backgroundColor: getProgressColor(Math.round((activityProgress / totalDays) * 100))
              }]} />
            </View>
          </View>

          <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 mb-3">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center flex-1">
                <View style={[styles.iconBadge, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="phone-portrait" size={20} color="#F97316" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    Batasi Screen Time
                  </Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                    {screenProgress} dari {totalDays} hari tercapai
                  </Text>
                </View>
              </View>
              <Text className="text-lg font-bold" style={{ color: getProgressColor(Math.round((screenProgress / totalDays) * 100)), fontFamily: 'PlusJakartaSans-Bold' }}>
                {Math.round((screenProgress / totalDays) * 100)}%
              </Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFill, { 
                width: `${(screenProgress / totalDays) * 100}%`, 
                backgroundColor: getProgressColor(Math.round((screenProgress / totalDays) * 100))
              }]} />
            </View>
          </View>

          <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center flex-1">
                <View style={[styles.iconBadge, { backgroundColor: '#E9D5FF' }]}>
                  <Ionicons name="heart" size={20} color="#A855F7" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    Refleksi Harian
                  </Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                    {reflectionProgress} dari {totalDays} hari tercapai
                  </Text>
                </View>
              </View>
              <Text className="text-lg font-bold" style={{ color: getProgressColor(Math.round((reflectionProgress / totalDays) * 100)), fontFamily: 'PlusJakartaSans-Bold' }}>
                {Math.round((reflectionProgress / totalDays) * 100)}%
              </Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFill, { 
                width: `${(reflectionProgress / totalDays) * 100}%`, 
                backgroundColor: getProgressColor(Math.round((reflectionProgress / totalDays) * 100))
              }]} />
            </View>
          </View>
          </View>
          )}
        </View>

        <View className="h-8" />
      </ScrollView>

      <BottomNav 
        activeRoute="stats"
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
    </View>
  );
}

const styles = StyleSheet.create({
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  periodButtonActive: {
    backgroundColor: '#2FA4A9',
  },
  periodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    fontFamily: 'PlusJakartaSans-SemiBold',
  },
  periodTextActive: {
    color: 'white',
    fontFamily: 'PlusJakartaSans-Bold',
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    width: '70%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    minHeight: 4,
  },
  progressSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
    marginTop: 16,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E2E2E',
    fontFamily: 'PlusJakartaSans-Bold',
    marginBottom: 24,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 999,
  },
});
