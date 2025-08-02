import { Platform } from 'react-native';
import * as Calendar from 'expo-calendar';
import { EventDetails } from '@/types';
import { AuthService, MicrosoftGraphService } from './auth-service';

/**
 * Service for interacting with calendar APIs
 */
export const CalendarService = {
  /**
   * Create an event in the user's calendar
   */
  createEvent: async (eventDetails: EventDetails, provider: 'google' | 'microsoft' | 'icloud'): Promise<boolean> => {
    try {
      switch (provider) {
        case 'google':
          return await CalendarService.createGoogleEvent(eventDetails);
        case 'microsoft':
          return await CalendarService.createMicrosoftEvent(eventDetails);
        case 'icloud':
          if (Platform.OS === 'ios') {
            return await CalendarService.createiOSEvent(eventDetails);
          } else {
            throw new Error("iCloud calendar is only available on iOS devices");
          }
        default:
          throw new Error(`Unsupported provider: ${provider}`);
      }
    } catch (error) {
      console.error('Error creating calendar event:', error);
      throw error;
    }
  },

  /**
   * Create an event in iOS native calendar with specific calendar ID
   */
  createiOSEventWithCalendar: async (eventDetails: EventDetails, calendarId: string): Promise<boolean> => {
    try {
      if (Platform.OS !== 'ios') {
        throw new Error('iOS calendar is only available on iOS devices');
      }

      // Enhanced permission handling
      const { status: currentStatus } = await Calendar.getCalendarPermissionsAsync();
      
      if (currentStatus === 'denied') {
        throw new Error('Calendar access was previously denied. Please go to Settings → Privacy & Security → Calendars and enable access for this app.');
      }
      
      if (currentStatus !== 'granted') {
        const { status } = await Calendar.requestCalendarPermissionsAsync();
        if (status !== 'granted') {
          throw new Error('Calendar permission is required to create events. Please allow access to continue.');
        }
      }

      if (!eventDetails.startDate) {
        throw new Error('Event must have a start date');
      }

      // Create the event with the specific calendar ID
      const eventId = await Calendar.createEventAsync(calendarId, {
        title: eventDetails.title,
        startDate: eventDetails.startDate,
        endDate: eventDetails.endDate || new Date(eventDetails.startDate.getTime() + 60 * 60 * 1000),
        location: eventDetails.location,
        notes: eventDetails.description,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      
      console.log('iOS Calendar event created with ID:', eventId, 'in calendar:', calendarId);
      return true;
    } catch (error) {
      console.error('Error creating iOS Calendar event:', error);
      throw error;
    }
  },

  /**
   * Create an event in iOS native calendar
   */
  createiOSEvent: async (eventDetails: EventDetails): Promise<boolean> => {
    try {
      if (Platform.OS !== 'ios') {
        throw new Error('iOS calendar is only available on iOS devices');
      }

      // Check if Calendar API is available (some restricted devices might not have it)
      try {
        await Calendar.getCalendarPermissionsAsync();
      } catch (apiError) {
        // This could mean Calendar app is deleted or API is not available
        const errorMessage = apiError instanceof Error ? apiError.message : String(apiError);
        if (errorMessage.includes('not available') || errorMessage.includes('undefined')) {
          throw new Error('Calendar app appears to be deleted from this device. Please reinstall Calendar from the App Store to create events.');
        }
        throw new Error('Calendar functionality is not available on this device. This might be due to device restrictions or parental controls.');
      }

      // Enhanced permission handling
      const { status: currentStatus } = await Calendar.getCalendarPermissionsAsync();
      
      if (currentStatus === 'denied') {
        throw new Error('Calendar access was previously denied. Please go to Settings → Privacy & Security → Calendars and enable access for this app.');
      }
      
      if (currentStatus !== 'granted') {
        const { status } = await Calendar.requestCalendarPermissionsAsync();
        if (status !== 'granted') {
          throw new Error('Calendar permission is required to create events. Please allow access to continue.');
        }
      }

      // Get available calendars with enhanced error handling
      let calendars;
      try {
        calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      } catch (calendarError) {
        const errorMessage = calendarError instanceof Error ? calendarError.message : String(calendarError);
        if (errorMessage.includes('not found') || errorMessage.includes('deleted') || errorMessage.includes('unavailable')) {
          throw new Error('Calendar app appears to be deleted or disabled. Please reinstall Calendar from the App Store or check if it\'s restricted in Screen Time settings.');
        }
        throw new Error('Unable to access calendars. This might be due to device restrictions, parental controls, or the Calendar app being disabled. Please check your device settings.');
      }

      // Check if we got any calendars at all
      if (!calendars || calendars.length === 0) {
        throw new Error('No calendars found on this device. This usually means:\n\n• Calendar app is deleted or disabled\n• All calendar accounts are removed\n• Device restrictions are blocking calendar access\n\nPlease reinstall Calendar from the App Store or add a calendar account in Settings → Calendar → Accounts.');
      }

      console.log('Available calendars:', calendars.map(cal => ({
        id: cal.id,
        title: cal.title,
        source: cal.source.name,
        allowsModifications: cal.allowsModifications,
        type: cal.type
      })));
      
      // Find a writable calendar
      const writableCalendars = calendars.filter(cal => cal.allowsModifications);
      
      if (writableCalendars.length === 0) {
        throw new Error('No writable calendars found. This usually means:\n\n• Calendar app is disabled or restricted\n• All calendars are read-only\n• Parental controls are blocking calendar access\n\nPlease check Settings → Screen Time → Content & Privacy Restrictions → Apps → Calendar');
      }
      
      // Prefer local calendar, then iCloud, then others
      const defaultCalendar = writableCalendars.find(cal => 
        cal.source.name === 'Default' || 
        cal.source.type === Calendar.CalendarType.LOCAL ||
        cal.source.name.toLowerCase().includes('icloud')
      ) || writableCalendars[0];
      
      console.log('Selected calendar:', {
        id: defaultCalendar.id,
        title: defaultCalendar.title,
        source: defaultCalendar.source.name,
        allowsModifications: defaultCalendar.allowsModifications
      });

      if (!eventDetails.startDate) {
        throw new Error('Event must have a start date');
      }

      // Create the event with enhanced error handling
      let eventId;
      try {
        eventId = await Calendar.createEventAsync(defaultCalendar.id, {
          title: eventDetails.title,
          startDate: eventDetails.startDate,
          endDate: eventDetails.endDate || new Date(eventDetails.startDate.getTime() + 60 * 60 * 1000),
          location: eventDetails.location,
          notes: eventDetails.description,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
      } catch (createError) {
        const errorMessage = createError instanceof Error ? createError.message : String(createError);
        if (errorMessage.includes('read-only')) {
          throw new Error('Selected calendar is read-only. Please enable a writable calendar in your Calendar app settings.');
        } else if (errorMessage.includes('permission')) {
          throw new Error('Calendar permission was revoked. Please restart the app and grant calendar access.');
        } else if (errorMessage.includes('not found') || errorMessage.includes('deleted')) {
          throw new Error('Calendar was deleted or is no longer available. Please add a new calendar account or reinstall the Calendar app.');
        } else {
          throw new Error(`Failed to create calendar event: ${errorMessage || 'Unknown error'}. Please try again or check your calendar settings.`);
        }
      }
      
      console.log('iOS Calendar event created with ID:', eventId);
      return true;
    } catch (error) {
      console.error('Error creating iOS Calendar event:', error);
      throw error;
    }
  },

  /**
   * Create an event in Google Calendar
   */
  createGoogleEvent: async (eventDetails: EventDetails): Promise<boolean> => {
    try {
      const accessToken = await AuthService.getAccessToken('google');
      
      if (!accessToken) {
        throw new Error('No valid Google access token');
      }

      if (!eventDetails.startDate) {
        throw new Error('Event must have a start date');
      }

      // Format attendees for Google Calendar API
      const attendees = eventDetails.attendees.map(attendee => ({
        email: attendee.email,
        displayName: attendee.name,
      }));

      // Create event object for Google Calendar API
      const event = {
        summary: eventDetails.title,
        location: eventDetails.location,
        description: eventDetails.description,
        start: {
          dateTime: eventDetails.startDate.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        end: {
          dateTime: eventDetails.endDate 
            ? eventDetails.endDate.toISOString() 
            : new Date(eventDetails.startDate.getTime() + 60 * 60 * 1000).toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        attendees: attendees.length > 0 ? attendees : undefined,
      };

      // Send request to Google Calendar API
      const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Google Calendar API error: ${errorData.error?.message || 'Unknown error'}`);
      }

      return true;
    } catch (error) {
      console.error('Error creating Google Calendar event:', error);
      throw error;
    }
  },

  /**
   * Create an event in Microsoft Calendar
   */
  createMicrosoftEvent: async (eventDetails: EventDetails): Promise<boolean> => {
    try {
      console.log('📅 Creating Microsoft Calendar event:', eventDetails.title);
      
      const accessToken = await AuthService.getAccessToken('microsoft');
      
      if (!accessToken) {
        console.log('❌ No Microsoft access token available');
        throw new Error('No valid Microsoft access token');
      }
      
      console.log('✅ Microsoft access token retrieved');

      if (!eventDetails.startDate) {
        throw new Error('Event must have a start date');
      }

      // Format attendees for Microsoft Graph API
      const attendees = eventDetails.attendees.map(attendee => ({
        emailAddress: {
          address: attendee.email,
          name: attendee.name,
        },
        type: 'required',
      }));

      // Create event object for Microsoft Graph API
      const event = {
        subject: eventDetails.title,
        body: {
          contentType: 'text',
          content: eventDetails.description,
        },
        start: {
          dateTime: eventDetails.startDate.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        end: {
          dateTime: eventDetails.endDate 
            ? eventDetails.endDate.toISOString() 
            : new Date(eventDetails.startDate.getTime() + 60 * 60 * 1000).toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        location: {
          displayName: eventDetails.location,
        },
        attendees: attendees.length > 0 ? attendees : undefined,
      };

      // Send request to Microsoft Graph API
      console.log('🚀 Sending event to Microsoft Graph API...');
      console.log('📋 Event data:', JSON.stringify(event, null, 2));
      
      const response = await fetch('https://graph.microsoft.com/v1.0/me/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      });

      console.log('📊 Microsoft Graph API response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.log('❌ Microsoft Graph API error:', errorData);
        throw new Error(`Microsoft Graph API error: ${errorData.error?.message || 'Unknown error'}`);
      }

      const responseData = await response.json();
      console.log('✅ Microsoft Calendar event created successfully!');
      console.log('📅 Event ID:', responseData.id);

      return true;
    } catch (error) {
      console.error('Error creating Microsoft Calendar event:', error);
      throw error;
    }
  },
};