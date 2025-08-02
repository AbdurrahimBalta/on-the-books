import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';

interface CalendarItem {
  id: string;
  title: string;
  source: string;
  sourceType: string;
  allowsModifications: boolean;
}

interface CalendarState {
  isSetupComplete: boolean;
  defaultCalendarId: string | null;
  availableCalendars: CalendarItem[];
  hasPermission: boolean;
  isLoading: boolean;
  error: string | null;
}

interface CalendarActions {
  checkSetupStatus: () => Promise<boolean>;
  requestPermission: () => Promise<boolean>;
  loadCalendars: () => Promise<void>;
  setDefaultCalendar: (calendarId: string) => void;
  completeSetup: () => void;
  resetSetup: () => void;
}

const useCalendarStore = create<CalendarState & CalendarActions>()(
  persist(
    (set, get) => ({
      isSetupComplete: false,
      defaultCalendarId: null,
      availableCalendars: [],
      hasPermission: false,
      isLoading: false,
      error: null,

      checkSetupStatus: async () => {
        if (Platform.OS !== 'ios') {
          set({ isSetupComplete: true });
          return true;
        }

        try {
          const { status } = await Calendar.getCalendarPermissionsAsync();
          const hasPermission = status === 'granted';
          const { defaultCalendarId } = get();
          
          const isComplete = hasPermission && !!defaultCalendarId;
          
          set({ 
            hasPermission,
            isSetupComplete: isComplete
          });
          
          return isComplete;
        } catch (error) {
          console.error('Error checking setup status:', error);
          set({ error: 'Failed to check calendar setup status' });
          return false;
        }
      },

      requestPermission: async () => {
        if (Platform.OS !== 'ios') {
          return true;
        }

        try {
          set({ isLoading: true, error: null });
          
          const { status } = await Calendar.requestCalendarPermissionsAsync();
          const hasPermission = status === 'granted';
          
          set({ 
            hasPermission,
            isLoading: false,
            error: hasPermission ? null : 'Calendar permission is required to save events'
          });
          
          return hasPermission;
        } catch (error) {
          console.error('Error requesting permission:', error);
          set({ 
            isLoading: false,
            error: 'Failed to request calendar permission'
          });
          return false;
        }
      },

      loadCalendars: async () => {
        if (Platform.OS !== 'ios') {
          return;
        }

        try {
          set({ isLoading: true, error: null });
          
          const allCalendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
          
          // Debug: Log all calendars for development
          console.log('=== ALL CALENDARS FOUND ===');
          allCalendars.forEach(cal => {
            console.log(`Calendar: ${cal.title}`);
            console.log(`  - Source: ${cal.source.name} (${cal.source.type})`);
            console.log(`  - Writable: ${cal.allowsModifications}`);
            console.log(`  - ID: ${cal.id}`);
            console.log('---');
          });

          const writableCalendars = allCalendars
            .filter(cal => cal.allowsModifications)
            .map(cal => ({
              id: cal.id,
              title: cal.title,
              source: cal.source.name,
              sourceType: cal.source.type,
              allowsModifications: cal.allowsModifications,
            }));

          console.log('=== WRITABLE CALENDARS ===');
          writableCalendars.forEach(cal => {
            console.log(`✅ ${cal.title} (${cal.source})`);
          });

          if (writableCalendars.length === 0) {
            set({ 
              error: 'No writable calendars found. Please add a calendar account in Settings → Calendar → Accounts.',
              isLoading: false
            });
            return;
          }

          set({ 
            availableCalendars: writableCalendars,
            isLoading: false
          });
        } catch (error) {
          console.error('Error loading calendars:', error);
          set({ 
            error: 'Failed to load calendars',
            isLoading: false
          });
        }
      },

      setDefaultCalendar: (calendarId) => {
        set({ defaultCalendarId: calendarId });
      },

      completeSetup: () => {
        set({ isSetupComplete: true });
      },

      resetSetup: () => {
        set({ 
          isSetupComplete: false,
          defaultCalendarId: null,
          availableCalendars: [],
          hasPermission: false,
          error: null
        });
      }
    }),
    {
      name: 'calendar-setup-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isSetupComplete: state.isSetupComplete,
        defaultCalendarId: state.defaultCalendarId,
      }),
    }
  )
);

export default useCalendarStore; 