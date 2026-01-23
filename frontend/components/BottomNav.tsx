import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import QuickAddModal from './QuickAddModal';

interface NavItem {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  route: string;
}

interface BottomNavProps {
  activeRoute?: string;
  onNavigate?: (route: string) => void;
  onQuickAdd?: (type: 'sleep' | 'activity' | 'screen' | 'reflection') => void;
}

export default function BottomNav({ activeRoute = 'home', onNavigate, onQuickAdd }: BottomNavProps) {
  const router = useRouter();
  const [quickAddVisible, setQuickAddVisible] = useState(false);

  const navItems: NavItem[] = [
    { name: 'home', icon: 'home', label: 'Beranda', route: '/home' },
    { name: 'habits', icon: 'calendar', label: 'Kebiasaan', route: '/habits' },
    { name: 'add', icon: 'add-circle', label: 'Catat', route: '/home' },
    { name: 'stats', icon: 'stats-chart', label: 'Statistik', route: '/statistics' },
    { name: 'profile', icon: 'person', label: 'Profil', route: '/profile' },
  ];

  const handlePress = (item: NavItem) => {
    if (item.name === 'add') {
      setQuickAddVisible(true);
      return;
    }

    if (onNavigate) {
      onNavigate(item.name);
    } else {
      router.push(item.route);
    }
  };

  const handleQuickAddSelect = (type: 'sleep' | 'activity' | 'screen' | 'reflection') => {
    if (onQuickAdd) {
      onQuickAdd(type);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.navbar}>
        {navItems.map((item) => {
          const isActive = activeRoute === item.name;
          const isAddButton = item.name === 'add';

          return (
            <TouchableOpacity
              key={item.name}
              onPress={() => handlePress(item)}
              style={styles.navItem}
              activeOpacity={0.7}
            >
              <View style={styles.navContent}>
                {isAddButton ? (
                  <View style={[styles.addButton, styles.addButtonShadow]}>
                    <Ionicons name="add" size={32} color="white" />
                  </View>
                ) : (
                  <View style={[styles.iconContainer, isActive && styles.activeIconContainer]}>
                    <Ionicons 
                      name={isActive ? item.icon : `${item.icon}-outline` as any} 
                      size={26} 
                      color={isActive ? '#2FA4A9' : '#9CA3AF'} 
                    />
                  </View>
                )}
                <Text style={[
                  styles.label,
                  isAddButton && styles.addLabel,
                  isActive && styles.activeLabel
                ]}>
                  {item.label}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Quick Add Modal */}
      <QuickAddModal
        visible={quickAddVisible}
        onClose={() => setQuickAddVisible(false)}
        onSelectType={handleQuickAddSelect}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: -15,
    left: 0,
    right: 0,
    zIndex: 999,
  },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 64 : 50,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    paddingVertical: 8,
  },
  activeIconContainer: {
    backgroundColor: 'rgba(47, 164, 169, 0.1)',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#5B8DEF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  addButtonShadow: {
    shadowColor: '#5B8DEF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    fontFamily: 'PlusJakartaSans-Medium',
  },
  activeLabel: {
    color: '#2FA4A9',
    fontFamily: 'PlusJakartaSans-SemiBold',
  },
  addLabel: {
    color: '#5B8DEF',
    fontFamily: 'PlusJakartaSans-SemiBold',
  },
});
