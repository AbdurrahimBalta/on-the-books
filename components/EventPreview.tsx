import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Calendar, Clock, MapPin, Users, FileText } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { EventDetails } from '@/types';
import ContactItem from './ContactItem';

interface EventPreviewProps {
  eventDetails: EventDetails;
}

export default function EventPreview({ eventDetails }: EventPreviewProps) {
  const formatDate = (date: Date | null) => {
    if (!date) return 'Not set';
    return date.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date | null) => {
    if (!date) return '';
    return date.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const formatDateTime = (date: Date | null) => {
    if (!date) return 'Not set';
    return `${formatDate(date)} at ${formatTime(date)}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{eventDetails.title || 'Untitled Event'}</Text>
      
      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <Calendar size={20} color={colors.primary} style={styles.icon} />
          <View>
            <Text style={styles.detailLabel}>Start</Text>
            <Text style={styles.detailText}>{formatDateTime(eventDetails.startDate)}</Text>
          </View>
        </View>
        
        {eventDetails.endDate && (
          <View style={styles.detailRow}>
            <Clock size={20} color={colors.primary} style={styles.icon} />
            <View>
              <Text style={styles.detailLabel}>End</Text>
              <Text style={styles.detailText}>{formatDateTime(eventDetails.endDate)}</Text>
            </View>
          </View>
        )}
        
        {eventDetails.location && (
          <View style={styles.detailRow}>
            <MapPin size={20} color={colors.primary} style={styles.icon} />
            <View>
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailText}>{eventDetails.location}</Text>
            </View>
          </View>
        )}
        
        {eventDetails.attendees.length > 0 && (
          <View style={styles.detailRow}>
            <Users size={20} color={colors.primary} style={styles.icon} />
            <View style={styles.attendeesContainer}>
              <Text style={styles.detailLabel}>Attendees</Text>
              <View style={styles.attendeesList}>
                {eventDetails.attendees.map(attendee => (
                  <Text key={attendee.id} style={styles.attendeeName}>
                    {attendee.name}
                  </Text>
                ))}
              </View>
            </View>
          </View>
        )}
        
        {eventDetails.description && (
          <View style={styles.detailRow}>
            <FileText size={20} color={colors.primary} style={styles.icon} />
            <View>
              <Text style={styles.detailLabel}>Description</Text>
              <Text style={styles.detailText}>{eventDetails.description}</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  detailsContainer: {
    gap: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  icon: {
    marginRight: 12,
    marginTop: 2,
  },
  detailLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  detailText: {
    fontSize: 16,
    color: colors.text,
  },
  attendeesContainer: {
    flex: 1,
  },
  attendeesList: {
    marginTop: 8,
    gap: 4,
  },
  attendeeName: {
    fontSize: 16,
    color: colors.text,
    paddingVertical: 2,
  },
});