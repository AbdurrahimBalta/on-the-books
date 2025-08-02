import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, MapPin, Clock, Users, Trash2, Edit3 } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { EventDetails } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

interface SavedEvent extends EventDetails {
  id: string;
  createdAt: string;
  provider: 'ios' | 'microsoft' | 'google';
}

export default function EventsScreen() {
  const [events, setEvents] = useState<SavedEvent[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const savedEvents = await AsyncStorage.getItem('saved_events');
      if (savedEvents) {
        const parsedEvents = JSON.parse(savedEvents);
        // Sort by creation date, newest first
        const sortedEvents = parsedEvents.sort((a: SavedEvent, b: SavedEvent) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setEvents(sortedEvents);
      }
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  const deleteEvent = async (eventId: string) => {
    Alert.alert(
      'Delete Event',
      'Are you sure you want to delete this event?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedEvents = events.filter(event => event.id !== eventId);
              setEvents(updatedEvents);
              await AsyncStorage.setItem('saved_events', JSON.stringify(updatedEvents));
            } catch (error) {
              console.error('Error deleting event:', error);
              Alert.alert('Error', 'Failed to delete event');
            }
          },
        },
      ]
    );
  };

  const editEvent = (event: SavedEvent) => {
    // Navigate to edit screen with event data
    router.push({
      pathname: '/event/edit',
      params: { eventData: JSON.stringify(event) }
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'ios': return '☁️';
      case 'microsoft': return '📧';
      case 'google': return '🔵';
      default: return '📅';
    }
  };

  const getProviderName = (provider: string) => {
    switch (provider) {
      case 'ios': return 'iCloud';
      case 'microsoft': return 'Outlook';
      case 'google': return 'Google';
      default: return provider;
    }
  };

  const renderEventItem = ({ item }: { item: SavedEvent }) => (
    <View style={styles.eventCard}>
      <View style={styles.eventMain}>
        <View style={styles.eventInfo}>
          <Text style={styles.eventTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={styles.eventMeta}>
            {item.startDate && (
              <Text style={styles.eventTime}>
                {formatDate(item.startDate.toString())} • {formatTime(item.startDate.toString())}
              </Text>
            )}
            {item.location && (
              <Text style={styles.eventLocation} numberOfLines={1}>
                📍 {item.location}
              </Text>
            )}
          </View>
        </View>
        
        <View style={styles.eventRight}>
          <View style={styles.providerBadge}>
            <Text style={styles.providerIcon}>{getProviderIcon(item.provider)}</Text>
          </View>
          <View style={styles.eventActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => editEvent(item)}
            >
              <Edit3 size={14} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => deleteEvent(item.id)}
            >
              <Trash2 size={14} color={colors.error} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Calendar size={64} color={colors.textSecondary} />
      <Text style={styles.emptyStateTitle}>No Events Yet</Text>
      <Text style={styles.emptyStateText}>
        Create your first event from the Home tab to see it here
      </Text>
      <TouchableOpacity
        style={styles.createEventButton}
        onPress={() => router.push('/(tabs)')}
      >
        <Text style={styles.createEventButtonText}>Create Event</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.titleContainer}>
          <Text style={styles.pageTitle}>My Events</Text>
          <Text style={styles.eventCount}>
            {events.length} {events.length === 1 ? 'event' : 'events'}
          </Text>
        </View>

        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={renderEventItem}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={!loading ? renderEmptyState : null}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingTop: 40,
  },
  titleContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 8,
    letterSpacing: -0.8,
    fontStyle: 'italic',
  },
  eventCount: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '400',
  },
  listContainer: {
    paddingHorizontal: 24,
    flexGrow: 1,
  },
  eventCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  eventMain: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eventInfo: {
    flex: 1,
    marginRight: 16,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  eventMeta: {
    gap: 4,
  },
  eventTime: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '400',
  },
  eventLocation: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '400',
  },
  eventRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  providerBadge: {
    width: 28,
    height: 28,
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  providerIcon: {
    fontSize: 14,
  },
  eventActions: {
    flexDirection: 'row',
    gap: 6,
  },
  actionButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginTop: 24,
    marginBottom: 12,
    letterSpacing: -0.6,
  },
  emptyStateText: {
    fontSize: 17,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 32,
    fontWeight: '400',
  },
  createEventButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  createEventButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.background,
    letterSpacing: 0.2,
  },
}); 