import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface HabitInputModalProps {
  visible: boolean;
  habitType: 'sleep' | 'activity' | 'screen' | 'reflection' | null;
  currentValue?: number | string;
  onClose: () => void;
  onSave: (value: number | string) => void;
}

export default function HabitInputModal({ 
  visible, 
  habitType, 
  currentValue,
  onClose, 
  onSave 
}: HabitInputModalProps) {
  const [value, setValue] = useState(currentValue?.toString() || '');
  const [isClosing, setIsClosing] = useState(false);

  const slideAnim = useRef(new Animated.Value(500)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Update value when modal opens with new currentValue
  useEffect(() => {
    if (visible) {
      setIsClosing(false);
      if (currentValue !== undefined) {
        setValue(currentValue.toString());
      } else {
        setValue('');
      }
      
      // Animate slide up and fade in
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, currentValue]);

  const getHabitInfo = () => {
    switch (habitType) {
      case 'sleep':
        return {
          title: 'Tidur',
          icon: 'moon' as const,
          color: '#2FA4A9',
          bgColor: '#E6F7F8',
          placeholder: '7.5',
          unit: 'jam',
          description: 'Berapa jam kamu tidur semalam?',
          target: '7-8 jam',
        };
      case 'activity':
        return {
          title: 'Aktivitas Fisik',
          icon: 'walk' as const,
          color: '#5B8DEF',
          bgColor: '#EBF2FE',
          placeholder: '45',
          unit: 'menit',
          description: 'Berapa menit kamu berolahraga?',
          target: 'Min. 30 menit',
        };
      case 'screen':
        return {
          title: 'Waktu Layar',
          icon: 'phone-portrait' as const,
          color: '#F97316',
          bgColor: '#FEF3C7',
          placeholder: '2.5',
          unit: 'jam',
          description: 'Berapa jam screen time hari ini?',
          target: 'Maks. 3 jam',
        };
      case 'reflection':
        return {
          title: 'Refleksi Harian',
          icon: 'heart' as const,
          color: '#A855F7',
          bgColor: '#E9D5FF',
          placeholder: 'Baik',
          unit: '',
          description: 'Bagaimana mood kamu hari ini?',
          target: '',
        };
      default:
        return null;
    }
  };

  const habitInfo = getHabitInfo();

  const handleSave = () => {
    if (!value.trim() || isClosing) return;
    setIsClosing(true);
    
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 600,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (habitType === 'reflection') {
        onSave(value);
      } else {
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
          onSave(numValue);
        }
      }
      setValue('');
      slideAnim.setValue(500);
      fadeAnim.setValue(0);
      setIsClosing(false);
      onClose();
    });
  };

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 600,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setValue('');
      slideAnim.setValue(500);
      fadeAnim.setValue(0);
      setIsClosing(false);
      onClose();
    });
  };

  if (!habitInfo) return null;

  return (
    <Modal
      visible={visible || isClosing}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <TouchableOpacity 
          style={styles.backdrop} 
          activeOpacity={1} 
          onPress={handleClose}
        />
        
        <Animated.View 
          style={[
            styles.modalContainer,
            { transform: [{ translateY: slideAnim }] }
          ]}
        >
          {/* Header */}
          <View className="flex-row items-center justify-between px-6 pt-6 pb-4">
            <View className="w-16 h-16 items-center justify-center">
              <Ionicons name={habitInfo.icon} size={48} color={habitInfo.color} />
            </View>
            <TouchableOpacity onPress={handleClose} className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center">
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View className="px-6">
            <Text className="text-2xl font-bold text-text mb-2">{habitInfo.title}</Text>
            <Text className="text-sm text-gray-500 mb-4">{habitInfo.description}</Text>
            
            {habitInfo.target && (
              <View className="flex-row items-center bg-gray-50 px-3 py-2 rounded-xl self-start mb-6 gap-1.5">
                <Ionicons name="flag-outline" size={14} color={habitInfo.color} />
                <Text className="text-xs font-semibold" style={{ color: habitInfo.color }}>
                  Target: {habitInfo.target}
                </Text>
              </View>
            )}

            {/* Input */}
            {habitType === 'reflection' ? (
              <View className="mb-6">
                <Text className="text-sm font-semibold text-text mb-3">Pilih Mood</Text>
                <View className="flex-row gap-3">
                  {['Baik', 'Sedang', 'Buruk'].map((mood) => (
                    <TouchableOpacity
                      key={mood}
                      className={`flex-1 py-4 rounded-2xl border-2 items-center ${
                        value === mood 
                          ? 'bg-purple-100 border-purple-500' 
                          : 'bg-gray-50 border-gray-200'
                      }`}
                      onPress={() => setValue(mood)}
                    >
                      <Text
                        className={`text-sm font-semibold ${
                          value === mood ? 'text-purple-500' : 'text-gray-500'
                        }`}
                      >
                        {mood}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : (
              <View className="mb-6">
                <Text className="text-sm font-semibold text-text mb-3">Masukkan Nilai</Text>
                <View className="flex-row items-center bg-gray-50 rounded-2xl border-2 border-gray-200 px-5 h-16">
                  <TextInput
                    className="flex-1 text-2xl font-bold text-text"
                    value={value}
                    onChangeText={setValue}
                    placeholder={habitInfo.placeholder}
                    keyboardType="decimal-pad"
                    autoFocus
                  />
                  <Text className="text-lg font-semibold text-gray-400 ml-2">{habitInfo.unit}</Text>
                </View>
              </View>
            )}

            {/* Buttons */}
            <View className="flex-row gap-3 pb-6">
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={handleClose}
              >
                <Text className="text-base font-bold text-gray-600">Batal</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.saveButton,
                  { backgroundColor: habitInfo.color },
                  !value.trim() && styles.saveButtonDisabled
                ]}
                onPress={handleSave}
                disabled={!value.trim()}
              >
                <Text className="text-base font-bold text-white">Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  backdrop: {
    flex: 1,
  },
  modalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: '85%',
  },
  cancelButton: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButton: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
});
