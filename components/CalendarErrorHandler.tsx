import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { AlertCircle, Settings, RefreshCw } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import Button from './Button';

interface CalendarErrorHandlerProps {
  error: string;
  onRetry?: () => void;
}

export default function CalendarErrorHandler({ error, onRetry }: CalendarErrorHandlerProps) {
  const openSettings = () => {
    Linking.openSettings();
  };

  const getErrorType = (errorMessage: string) => {
    if (errorMessage.includes('permission') || errorMessage.includes('denied')) {
      return 'permission';
    } else if (errorMessage.includes('restricted') || errorMessage.includes('parental controls')) {
      return 'restricted';
    } else if (errorMessage.includes('read-only') || errorMessage.includes('writable')) {
      return 'readonly';
    } else if (errorMessage.includes('deleted') || errorMessage.includes('reinstall') || errorMessage.includes('App Store')) {
      return 'deleted';
    } else if (errorMessage.includes('not available') || errorMessage.includes('disabled')) {
      return 'unavailable';
    }
    return 'general';
  };

  const renderErrorContent = () => {
    const errorType = getErrorType(error);

    switch (errorType) {
      case 'permission':
        return (
          <View style={styles.errorContent}>
            <AlertCircle size={48} color={colors.error} style={styles.errorIcon} />
            <Text style={styles.errorTitle}>Calendar Permission Needed</Text>
            <Text style={styles.errorMessage}>
              We need access to your calendar to create events. This is completely safe - we only add new events and never read your existing calendar data.
            </Text>
            <View style={styles.buttonContainer}>
              <Button
                title="Open Settings"
                onPress={openSettings}
                icon={<Settings size={18} color={colors.background} />}
                style={styles.primaryButton}
              />
              {onRetry && (
                <Button
                  title="Try Again"
                  onPress={onRetry}
                  variant="outline"
                  icon={<RefreshCw size={18} color={colors.primary} />}
                  style={styles.secondaryButton}
                />
              )}
            </View>
          </View>
        );

      case 'restricted':
        return (
          <View style={styles.errorContent}>
            <AlertCircle size={48} color={colors.error} style={styles.errorIcon} />
            <Text style={styles.errorTitle}>Calendar Access Restricted</Text>
            <Text style={styles.errorMessage}>
              Calendar access appears to be restricted on this device. This might be due to:
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>• Parental controls or Screen Time restrictions</Text>
              <Text style={styles.bulletPoint}>• Corporate device management policies</Text>
              <Text style={styles.bulletPoint}>• Calendar app being disabled</Text>
            </View>
            <Text style={styles.solutionText}>
              To fix this, go to Settings → Screen Time → Content & Privacy Restrictions → Apps → Calendar
            </Text>
            <Button
              title="Open Settings"
              onPress={openSettings}
              icon={<Settings size={18} color={colors.background} />}
              style={styles.primaryButton}
            />
          </View>
        );

      case 'readonly':
        return (
          <View style={styles.errorContent}>
            <AlertCircle size={48} color={colors.error} style={styles.errorIcon} />
            <Text style={styles.errorTitle}>No Writable Calendars</Text>
            <Text style={styles.errorMessage}>
              All your calendars are currently read-only. To create events, you need at least one writable calendar.
            </Text>
            <Text style={styles.solutionText}>
              Try adding a new calendar in the Calendar app or check your calendar account settings.
            </Text>
            <View style={styles.buttonContainer}>
              <Button
                title="Open Calendar App"
                onPress={() => Linking.openURL('calshow://')}
                icon={<Settings size={18} color={colors.background} />}
                style={styles.primaryButton}
              />
              {onRetry && (
                <Button
                  title="Try Again"
                  onPress={onRetry}
                  variant="outline"
                  icon={<RefreshCw size={18} color={colors.primary} />}
                  style={styles.secondaryButton}
                />
              )}
            </View>
          </View>
        );

      case 'deleted':
        return (
          <View style={styles.errorContent}>
            <AlertCircle size={48} color={colors.error} style={styles.errorIcon} />
            <Text style={styles.errorTitle}>Calendar App Missing</Text>
            <Text style={styles.errorMessage}>
              The Calendar app appears to be deleted from your device. Since iOS 14, you can delete built-in apps like Calendar.
            </Text>
            <Text style={styles.solutionText}>
              To create calendar events, please reinstall the Calendar app from the App Store.
            </Text>
            <View style={styles.buttonContainer}>
              <Button
                title="Open App Store"
                onPress={() => Linking.openURL('https://apps.apple.com/app/calendar/id1108185179')}
                icon={<Settings size={18} color={colors.background} />}
                style={styles.primaryButton}
              />
              {onRetry && (
                <Button
                  title="Try Again"
                  onPress={onRetry}
                  variant="outline"
                  icon={<RefreshCw size={18} color={colors.primary} />}
                  style={styles.secondaryButton}
                />
              )}
            </View>
          </View>
        );

      case 'unavailable':
        return (
          <View style={styles.errorContent}>
            <AlertCircle size={48} color={colors.error} style={styles.errorIcon} />
            <Text style={styles.errorTitle}>Calendar Not Available</Text>
            <Text style={styles.errorMessage}>
              The Calendar functionality is not available on this device. This might be due to device restrictions or the Calendar app being completely disabled.
            </Text>
            <Text style={styles.solutionText}>
              Please check if the Calendar app is installed and enabled on your device.
            </Text>
            <Button
              title="Open Settings"
              onPress={openSettings}
              icon={<Settings size={18} color={colors.background} />}
              style={styles.primaryButton}
            />
          </View>
        );

      default:
        return (
          <View style={styles.errorContent}>
            <AlertCircle size={48} color={colors.error} style={styles.errorIcon} />
            <Text style={styles.errorTitle}>Calendar Error</Text>
            <Text style={styles.errorMessage}>{error}</Text>
            {onRetry && (
              <Button
                title="Try Again"
                onPress={onRetry}
                icon={<RefreshCw size={18} color={colors.primary} />}
                style={styles.primaryButton}
              />
            )}
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      {renderErrorContent()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: colors.background,
  },
  errorContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: 400,
    alignSelf: 'center',
  },
  errorIcon: {
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 16,
  },
  bulletList: {
    alignSelf: 'stretch',
    marginBottom: 16,
  },
  bulletPoint: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
    paddingLeft: 8,
  },
  solutionText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    fontWeight: '500',
    marginBottom: 24,
    backgroundColor: colors.primaryLight,
    padding: 12,
    borderRadius: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  primaryButton: {
    minWidth: 140,
  },
  secondaryButton: {
    minWidth: 120,
  },
}); 