import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BottomNav from '@/components/BottomNav';
import { Skeleton } from '@/components/SkeletonLoader';

export default function StatisticsScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month'>('week');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const weeklyData = [
    { day: 'Sen', sleep: 7.5, activity: 45, screen: 2.5, mood: 4 },
    { day: 'Sel', sleep: 6.5, activity: 30, screen: 3.5, mood: 3 },
    { day: 'Rab', sleep: 8, activity: 60, screen: 2, mood: 5 },
    { day: 'Kam', sleep: 7, activity: 40, screen: 3, mood: 4 },
    { day: 'Jum', sleep: 6, activity: 20, screen: 4, mood: 2 },
    { day: 'Sab', sleep: 9, activity: 90, screen: 1.5, mood: 5 },
    { day: 'Min', sleep: 8.5, activity: 75, screen: 2, mood: 5 },
  ];

  const maxSleep = 10;
  const maxActivity = 120;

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
          <Text className="text-3xl font-bold text-text mb-2">Statistik</Text>
          <Text className="text-sm text-gray-500">Pantau perkembangan kebiasaanmu</Text>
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
                <Text className="text-xs text-gray-500 ml-2">Streak</Text>
              </View>
              <Text className="text-2xl font-bold text-text">7</Text>
              <Text className="text-xs text-gray-500">hari beruntun</Text>
            </View>

            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View className="flex-row items-center mb-2">
                <View style={[styles.iconBadge, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="checkmark-circle" size={16} color="#F59E0B" />
                </View>
                <Text className="text-xs text-gray-500 ml-2">Konsistensi</Text>
              </View>
              <Text className="text-2xl font-bold text-text">89%</Text>
              <Text className="text-xs text-gray-500">minggu ini</Text>
            </View>
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View className="flex-row items-center mb-2">
                <View style={[styles.iconBadge, { backgroundColor: '#DBEAFE' }]}>
                  <Ionicons name="calendar" size={16} color="#5B8DEF" />
                </View>
                <Text className="text-xs text-gray-500 ml-2">Total Hari</Text>
              </View>
              <Text className="text-2xl font-bold text-text">24</Text>
              <Text className="text-xs text-gray-500">hari aktif</Text>
            </View>

            <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <View className="flex-row items-center mb-2">
                <View style={[styles.iconBadge, { backgroundColor: '#E9D5FF' }]}>
                  <Ionicons name="trophy" size={16} color="#A855F7" />
                </View>
                <Text className="text-xs text-gray-500 ml-2">Pencapaian</Text>
              </View>
              <Text className="text-2xl font-bold text-text">12</Text>
              <Text className="text-xs text-gray-500">target tercapai</Text>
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
                  <Text className="text-base font-bold text-text">Pola Tidur</Text>
                  <Text className="text-xs text-gray-500">Rata-rata 7.5 jam/hari</Text>
                </View>
              </View>
            </View>

            <View className="flex-row items-end justify-between h-40 mb-2">
              {weeklyData.map((data, index) => {
                const barHeight = (data.sleep / maxSleep) * 100;
                const isGood = data.sleep >= 7 && data.sleep <= 8;
                return (
                  <View key={index} className="flex-1 items-center">
                    <View className="w-full items-center mb-2">
                      <Text className="text-xs font-semibold text-gray-700">{data.sleep}h</Text>
                    </View>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${barHeight}%`,
                          backgroundColor: isGood ? '#2FA4A9' : '#9CA3AF',
                        },
                      ]}
                    />
                    <Text className="text-xs text-gray-500 mt-2">{data.day}</Text>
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
                  <Text className="text-base font-bold text-text">Aktivitas Fisik</Text>
                  <Text className="text-xs text-gray-500">Rata-rata 51 menit/hari</Text>
                </View>
              </View>
            </View>

            <View className="flex-row items-end justify-between h-40 mb-2">
              {weeklyData.map((data, index) => {
                const barHeight = (data.activity / maxActivity) * 100;
                const isGood = data.activity >= 30;
                return (
                  <View key={index} className="flex-1 items-center">
                    <View className="w-full items-center mb-2">
                      <Text className="text-xs font-semibold text-gray-700">{data.activity}m</Text>
                    </View>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${barHeight}%`,
                          backgroundColor: isGood ? '#5B8DEF' : '#9CA3AF',
                        },
                      ]}
                    />
                    <Text className="text-xs text-gray-500 mt-2">{data.day}</Text>
                  </View>
                );
              })}
            </View>
          </View>
          )}
        </View>

        <View className="px-6 mb-6">
          <Text className="text-lg font-bold text-text mb-4">Progress Kebiasaan</Text>
          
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
                  <Text className="text-sm font-bold text-text">Tidur Teratur</Text>
                  <Text className="text-xs text-gray-500">6 dari 7 hari tercapai</Text>
                </View>
              </View>
              <Text className="text-lg font-bold text-primary">86%</Text>
            </View>
            <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <View className="h-full bg-primary rounded-full" style={{ width: '86%' }} />
            </View>
          </View>

          <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 mb-3">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center flex-1">
                <View style={[styles.iconBadge, { backgroundColor: '#EBF2FE' }]}>
                  <Ionicons name="walk" size={20} color="#5B8DEF" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-bold text-text">Olahraga Rutin</Text>
                  <Text className="text-xs text-gray-500">5 dari 7 hari tercapai</Text>
                </View>
              </View>
              <Text className="text-lg font-bold text-secondary">71%</Text>
            </View>
            <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <View className="h-full bg-secondary rounded-full" style={{ width: '71%' }} />
            </View>
          </View>

          <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 mb-3">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center flex-1">
                <View style={[styles.iconBadge, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="phone-portrait" size={20} color="#F97316" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-bold text-text">Batasi Screen Time</Text>
                  <Text className="text-xs text-gray-500">4 dari 7 hari tercapai</Text>
                </View>
              </View>
              <Text className="text-lg font-bold" style={{ color: '#F97316' }}>57%</Text>
            </View>
            <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <View className="h-full rounded-full" style={{ width: '57%', backgroundColor: '#F97316' }} />
            </View>
          </View>

          <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center flex-1">
                <View style={[styles.iconBadge, { backgroundColor: '#E9D5FF' }]}>
                  <Ionicons name="heart" size={20} color="#A855F7" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-bold text-text">Refleksi Harian</Text>
                  <Text className="text-xs text-gray-500">7 dari 7 hari tercapai</Text>
                </View>
              </View>
              <Text className="text-lg font-bold" style={{ color: '#A855F7' }}>100%</Text>
            </View>
            <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <View className="h-full rounded-full" style={{ width: '100%', backgroundColor: '#A855F7' }} />
            </View>
          </View>
          </View>
          )}
        </View>

        <View className="h-8" />
      </ScrollView>

      <BottomNav activeRoute="stats" />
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
  },
  periodTextActive: {
    color: 'white',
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
});
