import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import BottomNav from '@/components/BottomNav';
import EditHabitModal from '@/components/EditHabitModal';
import HabitInputModal from '@/components/HabitInputModal';
import { Skeleton } from '@/components/SkeletonLoader';
import { habitsService, Habit } from '@/services/habits';
import { reflectionsService, Reflection } from '@/services/reflections';

export default function HabitsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [habits, setHabits] = useState<Habit[]>([]);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [calendarDays, setCalendarDays] = useState<Date[]>([]);
  
  // Edit modal states
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [selectedReflection, setSelectedReflection] = useState<Reflection | null>(null);
  const [selectedDate, setSelectedDate] = useState('');

  // Quick add modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHabitType, setSelectedHabitType] = useState<'sleep' | 'activity' | 'screen' | 'reflection' | null>(null);
  const [todayHabit, setTodayHabit] = useState<Habit | null>(null);
  const [todayReflection, setTodayReflection] = useState<Reflection | null>(null);

  useEffect(() => {
    loadData();
    generateCalendar();
  }, [selectedMonth]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [habitsData, reflectionsData] = await Promise.all([
        habitsService.getUserHabits(),
        reflectionsService.getUserReflections(),
      ]);
      setHabits(habitsData);
      setReflections(reflectionsData);
      
      // Load today's data for quick add
      const todayHabitData = await habitsService.getTodayHabit();
      const todayReflectionData = await reflectionsService.getTodayReflection();
      setTodayHabit(todayHabitData);
      setTodayReflection(todayReflectionData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const generateCalendar = () => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    // Sunday = 0, Monday = 1, etc. We want Monday = 0
    let startingDayOfWeek = firstDay.getDay();
    startingDayOfWeek = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1;

    const days: Date[] = [];
    
    // Add empty days for alignment (Monday start)
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(new Date(0));
    }
    
    // Add actual days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    setCalendarDays(days);
  };

  const getDayStatus = (date: Date) => {
    if (date.getTime() === 0) return 'empty';
    
    // Format date to YYYY-MM-DD in local timezone
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    
    const habit = habits.find(h => h.date.startsWith(dateStr));
    const reflection = reflections.find(r => r.date.startsWith(dateStr));
    
    if (!habit && !reflection) return 'none';
    
    const habitCount = [
      habit?.sleep_hours,
      habit?.activity_minutes,
      habit?.screen_time_minutes,
      reflection?.mood
    ].filter(Boolean).length;
    
    if (habitCount === 4) return 'complete';
    if (habitCount > 0) return 'partial';
    return 'none';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete': return '#10B981';
      case 'partial': return '#F59E0B';
      case 'none': return '#E5E7EB';
      default: return 'transparent';
    }
  };

  const changeMonth = (direction: number) => {
    const newDate = new Date(selectedMonth);
    newDate.setMonth(newDate.getMonth() + direction);
    setSelectedMonth(newDate);
  };

  const handleEdit = (habit: Habit) => {
    const dateStr = habit.date.split('T')[0];
    const reflection = reflections.find(r => r.date.startsWith(dateStr));
    
    setSelectedHabit(habit);
    setSelectedReflection(reflection || null);
    setSelectedDate(dateStr);
    setEditModalVisible(true);
  };

  const handleDelete = (habit: Habit) => {
    Alert.alert(
      'Hapus Data',
      'Yakin ingin menghapus data kebiasaan ini?',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Hapus', 
          style: 'destructive',
          onPress: async () => {
            // TODO: Implement delete API
            Alert.alert('Info', 'Fitur hapus akan segera tersedia');
          }
        },
      ]
    );
  };

  const handleSaveEdit = async (habitData: any, reflectionData: any) => {
    try {
      // Update habit if has data
      if (habitData.sleep_hours || habitData.activity_minutes || habitData.screen_time_minutes) {
        await habitsService.createHabit(habitData);
      }
      
      // Update reflection if has mood
      if (reflectionData.mood) {
        await reflectionsService.createReflection(reflectionData);
      }
      
      setEditModalVisible(false); // Close modal first
      Alert.alert('Berhasil', 'Data berhasil diperbarui!');
      await loadData();
    } catch (error: any) {
      console.error('Error updating:', error);
      Alert.alert('Error', error.response?.data?.error || 'Gagal memperbarui data');
    }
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

  const monthName = selectedMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  // Calculate quick stats
  const longestSleep = habits.reduce((max, h) => Math.max(max, h.sleep_hours || 0), 0);
  const mostActivity = habits.reduce((max, h) => Math.max(max, h.activity_minutes || 0), 0);
  const leastScreen = habits.filter(h => h.screen_time_minutes).reduce((min, h) => 
    Math.min(min, h.screen_time_minutes || 999), 999);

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
            Kebiasaan
          </Text>
          <Text className="text-base text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
            Riwayat & kalender kebiasaanmu
          </Text>
        </View>

        {/* Calendar */}
        <View className="px-6 py-6">
          {loading ? (
            <Skeleton key="calendar-skeleton" width="100%" height={400} borderRadius={24} />
          ) : (
          <View key="calendar-content" className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
            {/* Month Selector */}
            <View className="flex-row items-center justify-between mb-6">
              <TouchableOpacity 
                onPress={() => changeMonth(-1)}
                className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
              >
                <Ionicons name="chevron-back" size={20} color="#2E2E2E" />
              </TouchableOpacity>
              
              <Text className="text-lg font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                {monthName}
              </Text>
              
              <TouchableOpacity 
                onPress={() => changeMonth(1)}
                className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
              >
                <Ionicons name="chevron-forward" size={20} color="#2E2E2E" />
              </TouchableOpacity>
            </View>

            {/* Day Headers */}
            <View className="flex-row mb-3">
              {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => (
                <View key={day} className="flex-1 items-center">
                  <Text className="text-xs font-semibold text-gray-500" style={{ fontFamily: 'PlusJakartaSans-SemiBold' }}>
                    {day}
                  </Text>
                </View>
              ))}
            </View>

            {/* Calendar Grid */}
            <View style={styles.calendarGrid}>
              {calendarDays.map((date, index) => {
                const status = getDayStatus(date);
                const isToday = date.toDateString() === new Date().toDateString();
                const isEmpty = date.getTime() === 0;
                
                return (
                  <View key={index} style={styles.calendarCell}>
                    {!isEmpty && (
                      <View 
                        style={[
                          styles.dayContainer,
                          { backgroundColor: getStatusColor(status) },
                          isToday && styles.todayBorder
                        ]}
                      >
                        <Text 
                          style={[
                            styles.dayText,
                            status === 'none' && styles.dayTextInactive
                          ]}
                        >
                          {date.getDate()}
                        </Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>

            {/* Legend */}
            <View className="flex-row justify-center gap-4 mt-4 pt-4 border-t border-gray-100">
              <View className="flex-row items-center">
                <View className="w-3 h-3 rounded-full bg-green-500 mr-1.5" />
                <Text className="text-xs text-gray-600" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                  Lengkap
                </Text>
              </View>
              <View className="flex-row items-center">
                <View className="w-3 h-3 rounded-full bg-yellow-500 mr-1.5" />
                <Text className="text-xs text-gray-600" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                  Sebagian
                </Text>
              </View>
              <View className="flex-row items-center">
                <View className="w-3 h-3 rounded-full bg-gray-200 mr-1.5" />
                <Text className="text-xs text-gray-600" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                  Kosong
                </Text>
              </View>
            </View>
          </View>
          )}
        </View>

        {/* Quick Stats */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-bold text-text mb-4" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
            Rekor Pribadi
          </Text>
          
          {loading ? (
            <View key="stats-skeleton" className="flex-row gap-3">
              <View className="flex-1">
                <Skeleton width="100%" height={110} borderRadius={16} />
              </View>
              <View className="flex-1">
                <Skeleton width="100%" height={110} borderRadius={16} />
              </View>
              <View className="flex-1">
                <Skeleton width="100%" height={110} borderRadius={16} />
              </View>
            </View>
          ) : (
          <View key="stats-content" className="flex-row gap-3">
            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View style={[styles.iconBadge, { backgroundColor: '#E6F7F8' }]}>
                <Ionicons name="moon" size={20} color="#2FA4A9" />
              </View>
              <Text className="text-2xl font-bold text-text mt-3" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                {longestSleep} jam
              </Text>
              <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                Tidur terlama
              </Text>
            </View>

            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View style={[styles.iconBadge, { backgroundColor: '#EBF2FE' }]}>
                <Ionicons name="walk" size={20} color="#5B8DEF" />
              </View>
              <Text className="text-2xl font-bold text-text mt-3" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                {mostActivity}m
              </Text>
              <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                Olahraga terbanyak
              </Text>
            </View>

            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View style={[styles.iconBadge, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="phone-portrait" size={20} color="#F97316" />
              </View>
              <Text className="text-2xl font-bold text-text mt-3" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                {leastScreen === 999 ? '0' : (leastScreen / 60).toFixed(1)} jam
              </Text>
              <Text className="text-xs text-gray-500" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                Layar terendah
              </Text>
            </View>
          </View>
          )}
        </View>

        {/* History List */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-bold text-text mb-4" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
            Riwayat 7 Hari Terakhir
          </Text>
          
          {loading ? (
            <View key="history-skeleton">
              <Skeleton width="100%" height={120} borderRadius={16} style={{ marginBottom: 12 }} />
              <Skeleton width="100%" height={120} borderRadius={16} style={{ marginBottom: 12 }} />
              <Skeleton width="100%" height={120} borderRadius={16} style={{ marginBottom: 12 }} />
            </View>
          ) : habits.length === 0 ? (
            <View key="history-empty" className="bg-white rounded-2xl p-8 items-center">
              <Ionicons name="calendar-outline" size={48} color="#D1D5DB" />
              <Text className="text-sm text-gray-500 mt-4" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                Belum ada riwayat
              </Text>
            </View>
          ) : (
            <View key="history-content" className="mt-2">
          
          {habits.slice(0, 7).map((habit, index) => {
            const date = new Date(habit.date);
            const dateStr = date.toLocaleDateString('id-ID', { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'short' 
            });
            const reflection = reflections.find(r => r.date.startsWith(habit.date.split('T')[0]));
            
            // Check if this is today's habit
            const formatter = new Intl.DateTimeFormat('en-CA', { 
              timeZone: 'Asia/Jakarta',
              year: 'numeric',
              month: '2-digit',
              day: '2-digit'
            });
            const today = formatter.format(new Date());
            const habitDate = habit.date.split('T')[0];
            const isToday = habitDate === today;
            
            return (
              <View key={habit.id} className="bg-white rounded-2xl p-4 mb-3 shadow-sm border border-gray-50">
                <View className="flex-row items-center justify-between mb-3">
                  <Text className="text-sm font-bold text-text" style={{ fontFamily: 'PlusJakartaSans-Bold' }}>
                    {dateStr}
                  </Text>
                  {isToday && (
                  <View className="flex-row gap-2">
                    <TouchableOpacity 
                      onPress={() => handleEdit(habit)}
                      className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
                    >
                      <Ionicons name="create-outline" size={16} color="#2FA4A9" />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => handleDelete(habit)}
                      className="w-8 h-8 rounded-full bg-red-50 items-center justify-center"
                    >
                      <Ionicons name="trash-outline" size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                  )}
                </View>

                <View className="gap-2">
                  {habit.sleep_hours && (
                    <View className="flex-row items-center">
                      <Ionicons name="moon" size={16} color="#2FA4A9" />
                      <Text className="text-xs text-gray-600 ml-2" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                        Tidur: {habit.sleep_hours} jam
                      </Text>
                    </View>
                  )}
                  {habit.activity_minutes && (
                    <View className="flex-row items-center">
                      <Ionicons name="walk" size={16} color="#5B8DEF" />
                      <Text className="text-xs text-gray-600 ml-2" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                        Olahraga: {habit.activity_minutes} menit
                      </Text>
                    </View>
                  )}
                  {habit.screen_time_minutes && (
                    <View className="flex-row items-center">
                      <Ionicons name="phone-portrait" size={16} color="#F97316" />
                      <Text className="text-xs text-gray-600 ml-2" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                        Layar: {(habit.screen_time_minutes / 60).toFixed(1)} jam
                      </Text>
                    </View>
                  )}
                  {reflection?.mood && (
                    <View className="flex-row items-center">
                      <Ionicons name="heart" size={16} color="#A855F7" />
                      <Text className="text-xs text-gray-600 ml-2" style={{ fontFamily: 'PlusJakartaSans-Regular' }}>
                        Mood: {reflection.mood}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
          </View>
          )}
        </View>

        {/* Bottom Spacing */}
        <View className="h-8" />
      </ScrollView>

      {/* Bottom Navigation */}
      <BottomNav 
        activeRoute="habits"
        onQuickAdd={(type) => {
          setSelectedHabitType(type);
          setModalVisible(true);
        }}
      />

      {/* Edit Modal */}
      <EditHabitModal
        visible={editModalVisible}
        habit={selectedHabit}
        reflection={selectedReflection}
        date={selectedDate}
        onClose={() => setEditModalVisible(false)}
        onSave={handleSaveEdit}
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
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarCell: {
    width: '14.28%',
    aspectRatio: 1,
    padding: 2,
  },
  dayContainer: {
    flex: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayBorder: {
    borderWidth: 2,
    borderColor: '#2FA4A9',
  },
  dayText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  dayTextInactive: {
    color: '#9CA3AF',
  },
});
