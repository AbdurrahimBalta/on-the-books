import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { Stack } from 'expo-router';
import { colors } from '@/constants/colors';
import Button from '@/components/Button';
import InputField from '@/components/InputField';
import DateTimePicker from '@/components/DateTimePicker';
import ContactSelector from '@/components/ContactSelector';
import useEventStore from '@/store/event-store';

export default function EditEventScreen() {
  const { 
    eventDetails, 
    updateEventDetails, 
    addAttendee, 
    removeAttendee 
  } = useEventStore();

  const handleSave = () => {
    if (!eventDetails.title) {
      Alert.alert('Missing Title', 'Please add a title for your event.');
      return;
    }

    if (!eventDetails.startDate) {
      Alert.alert('Missing Date', 'Please select a start date and time.');
      return;
    }

    router.back();
  };

  const handleStartDateChange = (date: Date) => {
    updateEventDetails({ startDate: date });
    
    // If end date is not set or is before start date, set it to 1 hour after start
    if (!eventDetails.endDate || date >= eventDetails.endDate) {
      const endDate = new Date(date);
      endDate.setHours(endDate.getHours() + 1);
      updateEventDetails({ endDate });
    }
  };

  const handleEndDateChange = (date: Date) => {
    updateEventDetails({ endDate: date });
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Edit Event',
        }}
      />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <InputField
          label="Title"
          value={eventDetails.title}
          onChangeText={(text) => updateEventDetails({ title: text })}
          placeholder="Add title"
        />
        
        <DateTimePicker
          label="Start"
          value={eventDetails.startDate}
          onChange={handleStartDateChange}
        />
        
        <DateTimePicker
          label="End"
          value={eventDetails.endDate}
          onChange={handleEndDateChange}
        />
        
        <InputField
          label="Location"
          value={eventDetails.location}
          onChangeText={(text) => updateEventDetails({ location: text })}
          placeholder="Add location"
        />
        
        <ContactSelector
          selectedContacts={eventDetails.attendees}
          onSelectContact={addAttendee}
          onRemoveContact={removeAttendee}
        />
        
        <InputField
          label="Description"
          value={eventDetails.description}
          onChangeText={(text) => updateEventDetails({ description: text })}
          placeholder="Add description"
          multiline
          numberOfLines={4}
        />
        
        <Button
          title="Save Changes"
          onPress={handleSave}
          style={styles.saveButton}
        />
      </ScrollView>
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
  saveButton: {
    marginTop: 20,
  },
});