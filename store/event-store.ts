import { create } from 'zustand';
import { EventDetails, EventState, Contact } from '@/types';
import { ContactsService } from '@/services/contacts-service';
import { AIService } from '@/services/ai-service';
import { CalendarService } from '@/services/calendar-service';
import { ImageUtils } from '@/utils/image-utils';
import useAuthStore from './auth-store';
import useCalendarStore from './calendar-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const initialEventDetails: EventDetails = {
  title: '',
  startDate: null,
  endDate: null,
  location: '',
  description: '',
  attendees: [],
};

type CalendarProvider = 'ios' | 'microsoft' | 'google';

const useEventStore = create<EventState & {
  selectedProvider: CalendarProvider | undefined;
  setSelectedProvider: (provider: CalendarProvider | undefined) => void;
  setInputText: (text: string) => void;
  setInputImage: (imageUri: string | null) => void;
  processInput: () => Promise<void>;
  updateEventDetails: (details: Partial<EventDetails>) => void;
  resetEvent: () => void;
  addAttendee: (contact: Contact) => void;
  removeAttendee: (contactId: string) => void;
  saveEvent: (provider?: 'ios' | 'microsoft' | 'google', calendarId?: string) => Promise<boolean>;
  setError: (error: string | null) => void;
  searchContacts: (query: string) => Promise<Contact[]>;
}>((set, get) => ({
  eventDetails: { ...initialEventDetails },
  inputText: '',
  inputImage: null,
  isProcessing: false,
  isPreviewReady: false,
  error: null,
  selectedProvider: undefined,

  setSelectedProvider: (provider) => {
    set({ selectedProvider: provider });
  },

  setInputText: (text) => {
    set({ inputText: text, error: null });
  },

  setInputImage: (imageUri) => {
    set({ inputImage: imageUri, error: null });
  },

  setError: (error) => {
    set({ error });
  },

  processInput: async () => {
    const { inputText, inputImage } = get();
    
    if (!inputText && !inputImage) {
      set({ error: "Please provide text or an image to process" });
      return;
    }
    
    set({ isProcessing: true, error: null });
    
    try {
      let extractedDetails: EventDetails;
      
      if (inputText) {
        // Process text input using AI
        extractedDetails = await AIService.processTextInput(inputText);
      } else if (inputImage) {
        // Convert image to base64 and process using AI
        const base64Image = await ImageUtils.imageToBase64(inputImage);
        extractedDetails = await AIService.processImageInput(base64Image);
      } else {
        throw new Error("No input provided");
      }
      
      // Set default calendar from calendar store
      const defaultCalendarId = useCalendarStore.getState().defaultCalendarId;
      if (defaultCalendarId) {
        extractedDetails.calendarId = defaultCalendarId;
      }
      
      set({
        eventDetails: extractedDetails,
        isProcessing: false,
        isPreviewReady: true,
      });
    } catch (error) {
      console.error('Error processing input:', error);
      set({ 
        isProcessing: false, 
        error: error instanceof Error ? error.message : "Failed to process input" 
      });
    }
  },

  updateEventDetails: (details) => {
    set({ 
      eventDetails: { 
        ...get().eventDetails, 
        ...details 
      } 
    });
  },

  resetEvent: () => {
    set({
      eventDetails: { ...initialEventDetails },
      inputText: '',
      inputImage: null,
      isPreviewReady: false,
      error: null,
      selectedProvider: undefined,
    });
  },

  addAttendee: (contact) => {
    const { eventDetails } = get();
    const attendees = [...eventDetails.attendees];
    
    if (!attendees.some(a => a.id === contact.id)) {
      attendees.push(contact);
      set({
        eventDetails: {
          ...eventDetails,
          attendees,
        }
      });
    }
  },

  removeAttendee: (contactId) => {
    const { eventDetails } = get();
    set({
      eventDetails: {
        ...eventDetails,
        attendees: eventDetails.attendees.filter(a => a.id !== contactId),
      }
    });
  },

  searchContacts: async (query) => {
    if (!query || query.length < 2) return [];
    
    try {
      return await ContactsService.searchContactsByName(query);
    } catch (error) {
      console.error('Error searching contacts:', error);
      return [];
    }
  },

  saveEvent: async (provider?: 'ios' | 'microsoft' | 'google', calendarId?: string) => {
    const { eventDetails } = get();
    
    // Validate event details
    if (!eventDetails.title || !eventDetails.startDate) {
      set({ error: "Event must have a title and start date" });
      return false;
    }
    
    try {
      console.log('🔄 Saving event with provider:', provider, 'calendarId:', calendarId);
      
      if (provider === 'microsoft') {
        // Save to Microsoft Calendar
        await CalendarService.createMicrosoftEvent(eventDetails);
        console.log('✅ Event saved to Microsoft Calendar');
      } else if (provider === 'google') {
        // Save to Google Calendar
        await CalendarService.createGoogleEvent(eventDetails);
        console.log('✅ Event saved to Google Calendar');
      } else {
        // Save to iOS native calendar (default)
      const targetCalendarId = calendarId || eventDetails.calendarId;
      
      if (!targetCalendarId) {
        set({ error: "Please select a calendar to save your event" });
        return false;
      }
      
        await CalendarService.createiOSEventWithCalendar(eventDetails, targetCalendarId);
        console.log('✅ Event saved to iOS Calendar');
      }
      
      // Save to local storage for Events tab
      try {
        const savedEvent = {
          id: Date.now().toString(),
          ...eventDetails,
          createdAt: new Date().toISOString(),
          provider: provider || 'ios',
        };
        
        const existingEvents = await AsyncStorage.getItem('saved_events');
        const events = existingEvents ? JSON.parse(existingEvents) : [];
        events.unshift(savedEvent); // Add to beginning (newest first)
        
        await AsyncStorage.setItem('saved_events', JSON.stringify(events));
        console.log('✅ Event saved to local storage for Events tab');
      } catch (storageError) {
        console.error('⚠️ Failed to save to local storage:', storageError);
        // Don't fail the entire operation if local storage fails
      }
      
      // Don't reset here - let the UI handle it after success modal
      return true;
    } catch (error) {
      console.error('❌ Error saving event:', error);
      set({ 
        error: error instanceof Error ? error.message : "Failed to save event" 
      });
      return false;
    }
  }
}));

export default useEventStore;