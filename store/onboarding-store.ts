import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type CalendarProvider = 'ios' | 'microsoft' | 'google';

interface OnboardingState {
  // First time user flags
  hasCompletedOnboarding: boolean;
  hasSelectedDefaultProvider: boolean;
  
  // User preferences
  defaultProvider: CalendarProvider | null;
  
  // Actions
  setHasCompletedOnboarding: (completed: boolean) => void;
  setDefaultProvider: (provider: CalendarProvider) => void;
  completeProviderSelection: (provider: CalendarProvider) => void;
  resetOnboarding: () => void;
}

const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      // Initial state
      hasCompletedOnboarding: false,
      hasSelectedDefaultProvider: false,
      defaultProvider: null,

      // Actions
      setHasCompletedOnboarding: (completed) => {
        set({ hasCompletedOnboarding: completed });
      },

      setDefaultProvider: (provider) => {
        set({ defaultProvider: provider });
      },

      completeProviderSelection: (provider) => {
        set({ 
          defaultProvider: provider,
          hasSelectedDefaultProvider: true,
          hasCompletedOnboarding: true 
        });
      },

      resetOnboarding: () => {
        set({
          hasCompletedOnboarding: false,
          hasSelectedDefaultProvider: false,
          defaultProvider: null,
        });
      },
    }),
    {
      name: 'onboarding-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useOnboardingStore; 