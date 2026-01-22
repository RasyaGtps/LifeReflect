import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function WelcomeScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Wellness Icons */}
        <View className="flex-row items-center justify-center mb-8 gap-6">
          <View style={styles.iconCircleLarge}>
            <Ionicons name="leaf" size={32} color="#2FA4A9" />
          </View>
          <View style={styles.iconCircleLarge}>
            <Ionicons name="heart" size={32} color="#FF6B6B" />
          </View>
          <View style={styles.iconCircleLarge}>
            <Ionicons name="time" size={32} color="#5B8DEF" />
          </View>
        </View>

        {/* App Name */}
        <Text className="text-5xl font-bold text-text mb-4 text-center">
          LifeReflect
        </Text>

        {/* Tagline */}
        <Text className="text-base text-gray-600 text-center px-8 mb-12 leading-6">
          Reflect your habits, build a better life
        </Text>

        {/* Features */}
        <View className="w-full px-8 mb-12">
          <View className="flex-row items-center mb-4">
            <View style={styles.featureIcon}>
              <Ionicons name="checkmark-circle" size={24} color="#2FA4A9" />
            </View>
            <Text className="text-sm text-gray-700 ml-3">Track your daily habits</Text>
          </View>
          <View className="flex-row items-center mb-4">
            <View style={styles.featureIcon}>
              <Ionicons name="checkmark-circle" size={24} color="#2FA4A9" />
            </View>
            <Text className="text-sm text-gray-700 ml-3">Reflect on your progress</Text>
          </View>
          <View className="flex-row items-center">
            <View style={styles.featureIcon}>
              <Ionicons name="checkmark-circle" size={24} color="#2FA4A9" />
            </View>
            <Text className="text-sm text-gray-700 ml-3">Build a healthier lifestyle</Text>
          </View>
        </View>

        {/* Buttons */}
        <View className="w-full px-8">
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => router.push('/login')}
            activeOpacity={0.9}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
            <Ionicons name="arrow-forward" size={20} color="white" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => router.push('/register')}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>Create New Account</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 40,
  },
  iconCircleLarge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E6F7F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#2FA4A9',
    borderRadius: 16,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2FA4A9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 16,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  secondaryButton: {
    backgroundColor: 'white',
    borderRadius: 16,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#2FA4A9',
  },
  secondaryButtonText: {
    color: '#2FA4A9',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
