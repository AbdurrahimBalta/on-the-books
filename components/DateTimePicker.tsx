import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { Calendar, Clock } from 'lucide-react-native';
import { colors } from '@/constants/colors';

interface DateTimePickerProps {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
}

export default function DateTimePicker({ label, value, onChange }: DateTimePickerProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const formatDate = (date: Date | null) => {
    if (!date) return 'Select date';
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date | null) => {
    if (!date) return 'Select time';
    return date.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  // In a real app, we would use a proper date picker
  // For this demo, we'll simulate the date picker by incrementing the date
  const handleDatePress = () => {
    const newDate = value ? new Date(value) : new Date();
    newDate.setDate(newDate.getDate() + 1);
    onChange(newDate);
  };

  // Similarly, simulate time picker by incrementing hours
  const handleTimePress = () => {
    const newDate = value ? new Date(value) : new Date();
    newDate.setHours(newDate.getHours() + 1);
    onChange(newDate);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pickerContainer}>
        <TouchableOpacity 
          style={styles.dateButton} 
          onPress={handleDatePress}
        >
          <Calendar size={18} color={colors.primary} style={styles.icon} />
          <Text style={styles.dateText}>{formatDate(value)}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.timeButton}
          onPress={handleTimePress}
        >
          <Clock size={18} color={colors.primary} style={styles.icon} />
          <Text style={styles.dateText}>{formatTime(value)}</Text>
        </TouchableOpacity>
      </View>
      
      {/* In a real app, we would render actual date/time pickers here */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: colors.text,
  },
  pickerContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  dateButton: {
    flex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
  },
  timeButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
  },
  icon: {
    marginRight: 8,
  },
  dateText: {
    fontSize: 16,
    color: colors.text,
  },
});