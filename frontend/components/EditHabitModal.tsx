import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, StyleSheet, ScrollView, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Habit } from '@/services/habits';
import { Reflection } from '@/services/reflections';

interface EditHabitModalProps {
  visible: boolean;
  habit: Habit | null;
  reflection: Reflection | null;
  date: string;
  onClose: () => void;
  onSave: (habitData: any, reflectionData: any) => void;
}

export default function EditHabitModal({ 
  visible, 
  habit,
  reflection,
  date,
  onClose, 
  onSave 
}: EditHabitModalProps) {
  const [sleep, setSleep] = useState('');
  const [activity, setActivity] = useState('');
  const [screen, setScreen] = useState('');
  const [mood, setMood] = useState('');
  const [isClosing, setIsClosing] = useState(false);
  
  const slideAnim = useRef(new Animated.Value(500)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setIsClosing(false);
      setSleep(habit?.sleep_hours?.toString() || '');
      setActivity(habit?.activity_minutes?.toString() || '');
      setScreen(habit?.screen_time_minutes ? (habit.screen_time_minutes / 60).toFixed(1) : '');
      setMood(reflection?.mood || '');
      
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
  }, [visible, habit, reflection]);

  const handleSave = () => {
    if (isClosing) return;
    setIsClosing(true);
    
    // Animate slide down and fade out before closing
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
      const habitData = {
        date: date,
        sleep_hours: sleep ? parseFloat(sleep) : undefined,
        activity_minutes: activity ? parseInt(activity) : undefined,
        screen_time_minutes: screen ? Math.round(parseFloat(screen) * 60) : undefined,
      };

      const reflectionData = {
        date: date,
        mood: mood || undefined,
        notes: '',
      };

      slideAnim.setValue(500);
      fadeAnim.setValue(0);
      setIsClosing(false);
      onSave(habitData, reflectionData);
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
      slideAnim.setValue(500);
      fadeAnim.setValue(0);
      setIsClosing(false);
      onClose();
    });
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long',
      year: 'numeric'
    });
  };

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
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Edit Kebiasaan</Text>
              <Text style={styles.subtitle}>{formatDate(date)}</Text>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Sleep */}
            <View style={styles.inputGroup}>
              <View style={styles.inputHeader}>
                <View style={[styles.iconBadge, { backgroundColor: '#E6F7F8' }]}>
                  <Ionicons name="moon" size={20} color="#2FA4A9" />
                </View>
                <Text style={styles.inputLabel}>Tidur (jam)</Text>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  value={sleep}
                  onChangeText={setSleep}
                  placeholder="7.5"
                  keyboardType="decimal-pad"
                />
                <Text style={styles.unit}>jam</Text>
              </View>
            </View>

            {/* Activity */}
            <View style={styles.inputGroup}>
              <View style={styles.inputHeader}>
                <View style={[styles.iconBadge, { backgroundColor: '#EBF2FE' }]}>
                  <Ionicons name="walk" size={20} color="#5B8DEF" />
                </View>
                <Text style={styles.inputLabel}>Olahraga (menit)</Text>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  value={activity}
                  onChangeText={setActivity}
                  placeholder="45"
                  keyboardType="number-pad"
                />
                <Text style={styles.unit}>menit</Text>
              </View>
            </View>

            {/* Screen Time */}
            <View style={styles.inputGroup}>
              <View style={styles.inputHeader}>
                <View style={[styles.iconBadge, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="phone-portrait" size={20} color="#F97316" />
                </View>
                <Text style={styles.inputLabel}>Waktu Layar (jam)</Text>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  value={screen}
                  onChangeText={setScreen}
                  placeholder="2.5"
                  keyboardType="decimal-pad"
                />
                <Text style={styles.unit}>jam</Text>
              </View>
            </View>

            {/* Mood */}
            <View style={styles.inputGroup}>
              <View style={styles.inputHeader}>
                <View style={[styles.iconBadge, { backgroundColor: '#E9D5FF' }]}>
                  <Ionicons name="heart" size={20} color="#A855F7" />
                </View>
                <Text style={styles.inputLabel}>Mood</Text>
              </View>
              <View style={styles.moodButtons}>
                {['Baik', 'Sedang', 'Buruk'].map((m) => (
                  <TouchableOpacity
                    key={m}
                    style={[
                      styles.moodButton,
                      mood === m && styles.moodButtonActive,
                    ]}
                    onPress={() => setMood(m)}
                  >
                    <Text
                      style={[
                        styles.moodButtonText,
                        mood === m && styles.moodButtonTextActive,
                      ]}
                    >
                      {m}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={handleClose}
            >
              <Text style={styles.cancelButtonText}>Batal</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Simpan</Text>
            </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E2E2E',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E2E2E',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    height: 52,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#2E2E2E',
  },
  unit: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
    marginLeft: 8,
  },
  moodButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  moodButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  moodButtonActive: {
    backgroundColor: '#E9D5FF',
    borderColor: '#A855F7',
  },
  moodButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  moodButtonTextActive: {
    color: '#A855F7',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  cancelButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#2FA4A9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: 'white',
  },
});
