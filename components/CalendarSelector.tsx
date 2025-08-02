import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator,
  Platform,
  Linking,
  ScrollView,
} from 'react-native';
import * as Calendar from 'expo-calendar';
import { Calendar as CalendarIcon, Check, Settings, RefreshCw } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import Button from './Button';

interface CalendarItem {
  id: string;
  title: string;
  source: string;
  sourceType: string;
  allowsModifications: boolean;
}

interface CalendarSelectorProps {
  selectedCalendarId: string | undefined;
  onSelectCalendar: (calendarId: string) => void;
}

export default function CalendarSelector({
  selectedCalendarId,
  onSelectCalendar,
}: CalendarSelectorProps) {
  const [calendars, setCalendars] = useState<CalendarItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [permissionStatus, setPermissionStatus] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadCalendars();
  }, []);

  const loadCalendars = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      if (Platform.OS !== 'ios') {
        setIsLoading(false);
        return;
      }

      // Check current permission status
      const { status } = await Calendar.getCalendarPermissionsAsync();
      setPermissionStatus(status);
      
      if (status === 'denied') {
        setError('Calendar access was denied. Please go to Settings → Privacy & Security → Calendars and enable access for this app.');
        setIsLoading(false);
        return;
      }
      
      if (status !== 'granted') {
        setError('Calendar permission is required to save events. Please allow access when prompted.');
        setIsLoading(false);
        return;
      }

      // Get available calendars
      const allCalendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      
      // Filter only writable calendars
      const writableCalendars = allCalendars
        .filter(cal => cal.allowsModifications)
        .map(cal => ({
          id: cal.id,
          title: cal.title,
          source: cal.source.name,
          sourceType: cal.source.type,
          allowsModifications: cal.allowsModifications,
        }));

      setCalendars(writableCalendars);
      
      if (writableCalendars.length === 0) {
        setError('No writable calendars found. Please add a calendar account in Settings → Calendar → Accounts.');
        setIsLoading(false);
        return;
      }
      
      // Auto-select calendar if none selected
      if (!selectedCalendarId && writableCalendars.length > 0) {
        const preferredCalendar = writableCalendars.find(cal => 
          cal.title.toLowerCase().includes('gmail') ||
          cal.source.toLowerCase().includes('gmail') ||
          cal.source.toLowerCase().includes('icloud')
        ) || writableCalendars[0];
        
        onSelectCalendar(preferredCalendar.id);
      }
    } catch (error) {
      console.error('Error loading calendars:', error);
      setError('Failed to load calendars. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const requestPermission = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      setPermissionStatus(status);
      
      if (status === 'granted') {
        // Reload calendars after permission granted
        await loadCalendars();
      } else {
        setError('Calendar permission is required to save events. Please allow access in Settings.');
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
      setError('Failed to request permission. Please try again.');
      setIsLoading(false);
    }
  };

  const openSettings = () => {
    Linking.openSettings();
  };

  const getCalendarIcon = (source: string, sourceType: string) => {
    if (source.toLowerCase().includes('gmail') || source.toLowerCase().includes('google')) {
      return '🔵'; // Google
    } else if (source.toLowerCase().includes('icloud')) {
      return '☁️'; // iCloud
    } else if (source.toLowerCase().includes('outlook') || source.toLowerCase().includes('microsoft')) {
      return '🟧'; // Microsoft
    } else {
      return '📅'; // Default
    }
  };

  const getCalendarDescription = (source: string, sourceType: string) => {
    if (source.toLowerCase().includes('gmail') || source.toLowerCase().includes('google')) {
      return 'Will sync to Google Calendar';
    } else if (source.toLowerCase().includes('icloud')) {
      return 'Will sync to iCloud';
    } else {
      return 'Local calendar';
    }
  };

  const handleSelectCalendar = (calendarId: string) => {
    onSelectCalendar(calendarId);
  };

  if (Platform.OS !== 'ios') {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Save to Calendar</Text>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.loadingText}>Loading calendars...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <View style={styles.errorButtons}>
            {permissionStatus === 'denied' ? (
              <Button
                title="Open Settings"
                onPress={openSettings}
                icon={<Settings size={16} color={colors.background} />}
                size="small"
                style={styles.errorButton}
              />
            ) : permissionStatus !== 'granted' ? (
              <Button
                title="Grant Permission"
                onPress={requestPermission}
                icon={<Settings size={16} color={colors.background} />}
                size="small"
                style={styles.errorButton}
              />
            ) : null}
            <Button
              title="Try Again"
              onPress={loadCalendars}
              variant="outline"
              icon={<RefreshCw size={16} color={colors.primary} />}
              size="small"
              style={styles.errorButton}
            />
          </View>
        </View>
      ) : (
        <ScrollView 
          style={styles.calendarList}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
        >
          {calendars.map((item) => {
            const isSelected = selectedCalendarId === item.id;
            
            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.calendarItem,
                  isSelected && styles.selectedCalendarItem,
                ]}
                onPress={() => handleSelectCalendar(item.id)}
              >
                <View style={styles.calendarItemLeft}>
                  <Text style={styles.calendarIcon}>
                    {getCalendarIcon(item.source, item.sourceType)}
                  </Text>
                  <View style={styles.calendarInfo}>
                    <Text style={styles.calendarName}>
                      {item.title}
                    </Text>
                    <Text style={styles.calendarDescription}>
                      {getCalendarDescription(item.source, item.sourceType)}
                    </Text>
                  </View>
                </View>
                
                {isSelected && (
                  <Check size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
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
    marginBottom: 12,
    color: colors.text,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: colors.textSecondary,
  },
  errorContainer: {
    padding: 16,
    backgroundColor: colors.errorLight,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    marginBottom: 12,
    lineHeight: 20,
  },
  errorButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  errorButton: {
    flex: 1,
    minWidth: 120,
  },
  calendarList: {
    maxHeight: 280,
    marginBottom: 8,
  },
  calendarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedCalendarItem: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
    borderWidth: 2,
  },
  calendarItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  calendarIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  calendarInfo: {
    flex: 1,
  },
  calendarName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  calendarDescription: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});