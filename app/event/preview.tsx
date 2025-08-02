import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { Stack } from 'expo-router';
import { Edit2, Check } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import Button from '@/components/Button';
import EventPreview from '@/components/EventPreview';
import CalendarSelector from '@/components/CalendarSelector';
import CalendarProviderSelector from '@/components/CalendarProviderSelector';
import CalendarProviderOnboarding from '@/components/CalendarProviderOnboarding';
import SuccessModal from '@/components/SuccessModal';
import useEventStore from '@/store/event-store';
import useCalendarStore from '@/store/calendar-store';
import useAuthStore from '@/store/auth-store';
import useOnboardingStore from '@/store/onboarding-store';
import { Platform } from 'react-native';

type CalendarProvider = 'ios' | 'microsoft' | 'google';

export default function EventPreviewScreen() {
  const { eventDetails, saveEvent, updateEventDetails, selectedProvider, setSelectedProvider, resetEvent } = useEventStore();
  const { defaultCalendarId, hasPermission, checkSetupStatus } = useCalendarStore();
  const { connectedAccounts } = useAuthStore();
  const { hasSelectedDefaultProvider, defaultProvider } = useOnboardingStore();
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Check if user needs onboarding on component mount
  useEffect(() => {
    checkOnboardingStatus();
  }, [hasSelectedDefaultProvider, defaultProvider]);

  // Initialize provider selection based on user's default choice
  useEffect(() => {
    if (hasSelectedDefaultProvider && defaultProvider) {
      initializeProviderSelection();
    }
  }, [connectedAccounts, hasPermission, defaultCalendarId, defaultProvider, hasSelectedDefaultProvider]);

  const checkOnboardingStatus = () => {
    // Show onboarding if user hasn't selected a default provider yet
    if (!hasSelectedDefaultProvider) {
      setShowOnboarding(true);
    }
  };

  const initializeProviderSelection = async () => {
    // Use user's default provider choice
    if (defaultProvider) {
      setSelectedProvider(defaultProvider);
      
      // If iOS provider, also set up calendar ID if available
      if (defaultProvider === 'ios' && hasPermission && defaultCalendarId) {
        updateEventDetails({ calendarId: defaultCalendarId });
      }
      
      // Check setup status for iOS if needed
      if (defaultProvider === 'ios' && Platform.OS === 'ios') {
        await checkSetupStatus();
      }
    }
  };

  const handleEdit = () => {
    router.push('/event/edit');
  };

  const handleCalendarSelect = (calendarId: string) => {
    updateEventDetails({ calendarId });
  };

  const handleProviderSelect = (provider: CalendarProvider) => {
    setSelectedProvider(provider);
    // Clear calendar ID when switching providers
    if (provider !== 'ios') {
      updateEventDetails({ calendarId: undefined });
    }
  };

  const handleSave = async () => {
    if (!eventDetails.title || !eventDetails.startDate) {
      Alert.alert('Missing Information', 'Please add a title and start time for your event.');
      return;
    }

    if (!selectedProvider) {
      Alert.alert('Select Calendar', 'Please select a calendar provider to save your event.');
      return;
    }

    // iOS calendar için calendar ID kontrolü
    if (selectedProvider === 'ios' && !eventDetails.calendarId) {
      Alert.alert('Select Calendar', 'Please select a calendar to save your event.');
      return;
    }

    setIsSaving(true);
    try {
      const success = await saveEvent(selectedProvider, eventDetails.calendarId);
      if (success) {
        setShowSuccess(true);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save event. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    resetEvent(); // Reset the event store after success
    router.replace('/(tabs)');
  };

  const handleOnboardingComplete = (provider: CalendarProvider) => {
    setShowOnboarding(false);
    setSelectedProvider(provider);
    
    // If iOS provider and has permission, set up calendar ID
    if (provider === 'ios' && hasPermission && defaultCalendarId) {
      updateEventDetails({ calendarId: defaultCalendarId });
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Event Preview',
          headerRight: () => (
            <Button
              title="Edit"
              onPress={handleEdit}
              variant="outline"
              size="small"
              icon={<Edit2 size={16} color={colors.primary} />}
              style={styles.editButton}
            />
          ),
        }}
      />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <EventPreview eventDetails={eventDetails} />
        
        <CalendarProviderSelector
          selectedProvider={selectedProvider}
          onSelectProvider={handleProviderSelect}
        />
        
        {selectedProvider === 'ios' && (
          <CalendarSelector
            selectedCalendarId={eventDetails.calendarId}
            onSelectCalendar={handleCalendarSelect}
          />
        )}
        
        <Button
          title={selectedProvider ? "Add to Calendar" : "Select a Calendar First"}
          onPress={handleSave}
          loading={isSaving}
          disabled={!selectedProvider}
          icon={!isSaving && selectedProvider && <Check size={18} color={colors.background} />}
          style={styles.saveButton}
        />
      </ScrollView>
      
      <SuccessModal
        visible={showSuccess}
        onClose={handleSuccessClose}
        message="Your event has been added to your calendar!"
      />
      
      <CalendarProviderOnboarding
        visible={showOnboarding}
        onClose={handleOnboardingComplete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  editButton: {
    marginRight: 8,
  },
  saveButton: {
    marginTop: 20,
  },
});