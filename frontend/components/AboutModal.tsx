import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Animated, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AboutModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function AboutModal({ visible, onClose }: AboutModalProps) {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 65,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 50,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <Animated.View 
          style={[
            styles.backdrop,
            { opacity: fadeAnim }
          ]}
        />
      </TouchableOpacity>

      <Animated.View 
        style={[
          styles.modalContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }
        ]}
      >
        <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Ionicons name="information-circle" size={32} color="#2FA4A9" />
            </View>
            <Text style={styles.title}>About LifeReflect</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView 
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tentang Aplikasi</Text>
              <Text style={styles.text}>
                LifeReflect adalah aplikasi untuk membantu kamu membangun kebiasaan sehat dan melakukan refleksi diri setiap hari. 
                Dengan LifeReflect, kamu bisa melacak pola tidur, aktivitas fisik, screen time, dan mood harian.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Fitur Utama</Text>
              <View style={styles.featureItem}>
                <Ionicons name="moon" size={20} color="#2FA4A9" />
                <Text style={styles.featureText}>Tracking tidur 7-8 jam</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="walk" size={20} color="#5B8DEF" />
                <Text style={styles.featureText}>Monitoring aktivitas fisik</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="phone-portrait" size={20} color="#F97316" />
                <Text style={styles.featureText}>Kontrol screen time</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="heart" size={20} color="#A855F7" />
                <Text style={styles.featureText}>Refleksi mood harian</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="stats-chart" size={20} color="#10B981" />
                <Text style={styles.featureText}>Statistik & progress tracking</Text>
              </View>
            </View>

            <View style={styles.versionContainer}>
              <Text style={styles.version}>Version 1.0.0</Text>
              <Text style={styles.copyright}>© 2026 LifeReflect</Text>
            </View>
          </ScrollView>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 24,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E6F7F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E2E2E',
    fontFamily: 'PlusJakartaSans-Bold',
  },
  closeButton: {
    position: 'absolute',
    top: 24,
    right: 24,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E2E2E',
    marginBottom: 12,
    fontFamily: 'PlusJakartaSans-Bold',
  },
  text: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 22,
    fontFamily: 'PlusJakartaSans-Regular',
  },
  subtext: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
    fontFamily: 'PlusJakartaSans-Regular',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#4B5563',
    marginLeft: 12,
    fontFamily: 'PlusJakartaSans-Regular',
  },
  techStack: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  techBadge: {
    backgroundColor: '#E6F7F8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  techText: {
    fontSize: 12,
    color: '#2FA4A9',
    fontWeight: '600',
    fontFamily: 'PlusJakartaSans-SemiBold',
  },
  versionContainer: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  version: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: 'PlusJakartaSans-Medium',
  },
  copyright: {
    fontSize: 11,
    color: '#D1D5DB',
    marginTop: 4,
    fontFamily: 'PlusJakartaSans-Regular',
  },
});
