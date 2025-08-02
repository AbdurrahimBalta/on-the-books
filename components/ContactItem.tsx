import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { X } from 'lucide-react-native';
import { Contact } from '@/types';
import { colors } from '@/constants/colors';

interface ContactItemProps {
  contact: Contact;
  onRemove?: (id: string) => void;
  onPress?: (contact: Contact) => void;
  selected?: boolean;
  compact?: boolean;
}

export default function ContactItem({
  contact,
  onRemove,
  onPress,
  selected = false,
  compact = false,
}: ContactItemProps) {
  const handlePress = () => {
    if (onPress) {
      onPress(contact);
    }
  };

  const handleRemove = () => {
    if (onRemove) {
      onRemove(contact.id);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        selected && styles.selected,
        compact && styles.compact,
        onPress && styles.pressable,
      ]}
      onPress={handlePress}
      disabled={!onPress}
    >
      <Image
        source={{ uri: contact.photoUrl || 'https://via.placeholder.com/40' }}
        style={[styles.avatar, compact && styles.compactAvatar]}
      />
      <View style={styles.textContainer}>
        <Text style={[styles.name, compact && styles.compactText]} numberOfLines={1}>
          {contact.name}
        </Text>
        {!compact && (
          <Text style={styles.email} numberOfLines={1}>
            {contact.email}
          </Text>
        )}
      </View>
      {onRemove && (
        <TouchableOpacity style={styles.removeButton} onPress={handleRemove}>
          <X size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.card,
    borderRadius: 8,
    marginBottom: 8,
  },
  selected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
    borderWidth: 1,
  },
  compact: {
    padding: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 0,
  },
  pressable: {
    opacity: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  compactAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 6,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  compactText: {
    fontSize: 14,
  },
  email: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  removeButton: {
    padding: 4,
  },
});