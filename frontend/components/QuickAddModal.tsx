import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface QuickAddModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectType: (type: 'sleep' | 'activity' | 'screen' | 'reflection') => void;
}

export default function QuickAddModal({ visible, onClose, onSelectType }: QuickAddModalProps) {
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

  const handleSelect = (type: 'sleep' | 'activity' | 'screen' | 'reflection') => {
    onSelectType(type);
    onClose();
  };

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
            <Text style={styles.title}>Catat Kebiasaan</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Options */}
          <View style={styles.options}>
            <TouchableOpacity 
              style={styles.option}
              onPress={() => handleSelect('sleep')}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: '#E6F7F8' }]}>
                <Ionicons name="moon" size={28} color="#2FA4A9" />
              </View>
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Catat Tidur</Text>
                <Text style={styles.optionSubtitle}>Berapa jam tidur hari ini?</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity 
              style={styles.option}
              onPress={() => handleSelect('activity')}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: '#EBF2FE' }]}>
                <Ionicons name="walk" size={28} color="#5B8DEF" />
              </View>
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Catat Olahraga</Text>
                <Text style={styles.optionSubtitle}>Berapa menit olahraga?</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity 
              style={styles.option}
              onPress={() => handleSelect('screen')}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="phone-portrait" size={28} color="#F97316" />
              </View>
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Catat Screen Time</Text>
                <Text style={styles.optionSubtitle}>Berapa jam layar hari ini?</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity 
              style={styles.option}
              onPress={() => handleSelect('reflection')}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: '#E9D5FF' }]}>
                <Ionicons name="heart" size={28} color="#A855F7" />
              </View>
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Catat Refleksi</Text>
                <Text style={styles.optionSubtitle}>Bagaimana mood hari ini?</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
            </TouchableOpacity>
          </View>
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E2E2E',
    fontFamily: 'PlusJakartaSans-Bold',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  options: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 4,
    fontFamily: 'PlusJakartaSans-SemiBold',
  },
  optionSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: 'PlusJakartaSans-Regular',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginHorizontal: 8,
  },
});
