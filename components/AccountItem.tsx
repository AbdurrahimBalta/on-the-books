import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Check, Star, Trash2 } from 'lucide-react-native';
import { ConnectedAccount } from '@/types';
import { colors } from '@/constants/colors';

interface AccountItemProps {
  account: ConnectedAccount;
  onSetDefault?: (userId: string) => void;
  onRemove?: (userId: string) => void;
  onSelect?: (account: ConnectedAccount) => void;
  isSelected?: boolean;
}

export default function AccountItem({
  account,
  onSetDefault,
  onRemove,
  onSelect,
  isSelected = false,
}: AccountItemProps) {
  const { user, isDefault } = account;

  const getProviderIcon = () => {
    switch (user.provider) {
      case 'google':
        return 'https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg';
      case 'microsoft':
        return 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg';
      case 'icloud':
        return 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Apple-logo.png';
      default:
        return 'https://via.placeholder.com/40';
    }
  };

  const getProviderName = () => {
    switch (user.provider) {
      case 'google':
        return 'Google';
      case 'microsoft':
        return 'Microsoft';
      case 'icloud':
        return 'Apple';
      default:
        return 'Unknown';
    }
  };

  const handleSetDefault = () => {
    if (onSetDefault && !isDefault) {
      onSetDefault(user.id);
    }
  };

  const handleRemove = () => {
    if (onRemove) {
      onRemove(user.id);
    }
  };

  const handleSelect = () => {
    if (onSelect) {
      onSelect(account);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isSelected && styles.selectedContainer,
      ]}
      onPress={handleSelect}
      disabled={!onSelect}
    >
      <View style={styles.accountInfo}>
        <View style={styles.avatarContainer}>
          {user.photoUrl ? (
            <Image
              source={{ uri: user.photoUrl }}
              style={styles.avatar}
            />
          ) : (
            <Image
              source={{ uri: getProviderIcon() }}
              style={styles.providerIcon}
            />
          )}
        </View>
        
        <View style={styles.textContainer}>
          <Text style={styles.name}>{user.name}</Text>
          <View style={styles.providerContainer}>
            <Text style={styles.provider}>{getProviderName()}</Text>
            <Text style={styles.email}>{user.email}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.actions}>
        {isSelected && (
          <Check size={20} color={colors.primary} style={styles.selectedIcon} />
        )}
        
        {isDefault ? (
          <View style={styles.defaultBadge}>
            <Star size={14} color={colors.background} />
            <Text style={styles.defaultText}>Default</Text>
          </View>
        ) : onSetDefault ? (
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={handleSetDefault}
          >
            <Star size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        ) : null}
        
        {onRemove && (
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={handleRemove}
          >
            <Trash2 size={18} color={colors.error} />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  selectedContainer: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
    borderWidth: 1,
  },
  accountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  providerIcon: {
    width: 30,
    height: 30,
    margin: 5,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  providerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  provider: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
    marginRight: 6,
  },
  email: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 6,
    marginLeft: 4,
  },
  defaultBadge: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  defaultText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  selectedIcon: {
    marginRight: 8,
  },
});