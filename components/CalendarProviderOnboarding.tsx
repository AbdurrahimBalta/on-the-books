import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity,
  Alert,
  Platform,
  ScrollView,
} from 'react-native';
import { X, Check, Plus, AlertCircle } from 'lucide-react-native';
import Svg, { Path, LinearGradient, Stop, Defs } from 'react-native-svg';
import { colors } from '@/constants/colors';
import useAuthStore from '@/store/auth-store';
import useOnboardingStore from '@/store/onboarding-store';
import * as Calendar from 'expo-calendar';
import { Linking } from 'react-native';

// SVG Icon Components (same as CalendarProviderSelector)
const AppleIcon = ({ size = 24 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 22.773 22.773" fill="none">
    <Path 
      d="M15.769,0c0.053,0,0.106,0,0.162,0c0.13,1.606-0.483,2.806-1.228,3.675c-0.731,0.863-1.732,1.7-3.351,1.573c-0.108-1.583,0.506-2.694,1.25-3.561C13.292,0.879,14.557,0.16,15.769,0z"
      fill="#000000"
    />
    <Path 
      d="M20.67,16.716c0,0.016,0,0.03,0,0.045c-0.455,1.378-1.104,2.559-1.896,3.655c-0.723,0.995-1.609,2.334-3.191,2.334c-1.367,0-2.275-0.879-3.676-0.903c-1.482-0.024-2.297,0.735-3.652,0.926c-0.155,0-0.31,0-0.462,0c-0.995-0.144-1.798-0.932-2.383-1.642c-1.725-2.098-3.058-4.808-3.306-8.276c0-0.34,0-0.679,0-1.019c0.105-2.482,1.311-4.5,2.914-5.478c0.846-0.52,2.009-0.963,3.304-0.765c0.555,0.086,1.122,0.276,1.619,0.464c0.471,0.181,1.06,0.502,1.618,0.485c0.378-0.011,0.754-0.208,1.135-0.347c1.116-0.403,2.21-0.865,3.652-0.648c1.733,0.262,2.963,1.032,3.723,2.22c-1.466,0.933-2.625,2.339-2.427,4.74C17.818,14.688,19.086,15.964,20.67,16.716z"
      fill="#000000"
    />
  </Svg>
);

const GmailIcon = ({ size = 24 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="52 42 88 66" fill="none">
    <Path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/>
    <Path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/>
    <Path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/>
    <Path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/>
    <Path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/>
  </Svg>
);

const OutlookIcon = ({ size = 24 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 1831.085 1703.335" fill="none">
    <Path fill="#0A2767" d="M1831.083,894.25c0.1-14.318-7.298-27.644-19.503-35.131h-0.213l-0.767-0.426l-634.492-375.585c-2.74-1.851-5.583-3.543-8.517-5.067c-24.498-12.639-53.599-12.639-78.098,0c-2.934,1.525-5.777,3.216-8.517,5.067L446.486,858.693l-0.766,0.426c-19.392,12.059-25.337,37.556-13.278,56.948c3.553,5.714,8.447,10.474,14.257,13.868l634.492,375.585c2.749,1.835,5.592,3.527,8.517,5.068c24.498,12.639,53.599,12.639,78.098,0c2.925-1.541,5.767-3.232,8.517-5.068l634.492-375.585C1823.49,922.545,1831.228,908.923,1831.083,894.25z"/>
    <Path fill="#0364B8" d="M520.453,643.477h416.38v381.674h-416.38V643.477z M1745.917,255.5V80.908c1-43.652-33.552-79.862-77.203-80.908H588.204C544.552,1.046,510,37.256,511,80.908V255.5l638.75,170.333L1745.917,255.5z"/>
    <Path fill="#0078D4" d="M511,255.5h425.833v383.25H511V255.5z"/>
    <Path fill="#28A8EA" d="M1362.667,255.5H936.833v383.25L1362.667,1022h383.25V638.75L1362.667,255.5z"/>
    <Path fill="#0078D4" d="M936.833,638.75h425.833V1022H936.833V638.75z"/>
    <Path fill="#0364B8" d="M936.833,1022h425.833v383.25H936.833V1022z"/>
    <Path fill="#14447D" d="M520.453,1025.151h416.38v346.969h-416.38V1025.151z"/>
    <Path fill="#0078D4" d="M1362.667,1022h383.25v383.25h-383.25V1022z"/>
  </Svg>
);

type CalendarProvider = 'ios' | 'microsoft' | 'google';

interface CalendarProviderOnboardingProps {
  visible: boolean;
  onClose: (provider: CalendarProvider) => void;
}

export default function CalendarProviderOnboarding({
  visible,
  onClose,
}: CalendarProviderOnboardingProps) {
  const { connectedAccounts, signIn, isLoading } = useAuthStore();
  const { completeProviderSelection } = useOnboardingStore();
  const [selectedProvider, setSelectedProvider] = useState<CalendarProvider | null>(null);

  // Auto-reset loading state after timeout (silent background fix)
  React.useEffect(() => {
    if (isLoading) {
      console.log('⚠️ Onboarding: Detected loading state, auto-reset in 30 seconds...');
      const timeout = setTimeout(() => {
        console.log('🔄 Auto-resetting stuck loading state after 30 seconds...');
        const { setLoading } = useAuthStore.getState();
        setLoading(false);
      }, 30000); // Much longer timeout for OAuth flows

      return () => clearTimeout(timeout);
    }
  }, [isLoading]);

  const getProviderStatus = (provider: CalendarProvider) => {
    if (provider === 'ios') {
      return Platform.OS === 'ios' ? 'available' : 'not_supported';
    }
    
    const isConnected = connectedAccounts.some(acc => acc.user.provider === provider);
    return isConnected ? 'connected' : 'needs_setup';
  };

  const getProviderStatusText = (provider: CalendarProvider) => {
    const status = getProviderStatus(provider);
    switch (status) {
      case 'connected': return 'Connected';
      case 'available': return 'Available';
      case 'needs_setup': return 'Needs Setup';
      case 'not_supported': return 'Not Available';
      default: return '';
    }
  };

  const getProviderStatusColor = (provider: CalendarProvider) => {
    const status = getProviderStatus(provider);
    switch (status) {
      case 'connected': return colors.success;
      case 'available': return colors.success;
      case 'needs_setup': return colors.secondary;
      case 'not_supported': return colors.textSecondary;
      default: return colors.textSecondary;
    }
  };

  const getProviderDescription = (provider: CalendarProvider) => {
    switch (provider) {
      case 'ios': 
        return Platform.OS === 'ios' 
          ? 'Use your device\'s built-in calendar' 
          : 'Only available on iOS devices';
      case 'microsoft': 
        return getProviderStatus(provider) === 'connected'
          ? 'Save events to your Outlook calendar'
          : 'Connect your Microsoft account first';
      case 'google': 
        return getProviderStatus(provider) === 'connected'
          ? 'Save events to your Google Calendar'
          : 'Connect your Google account first';
      default: return '';
    }
  };

  const handleProviderSelect = async (provider: CalendarProvider) => {
    const status = getProviderStatus(provider);
    
    if (status === 'not_supported') {
      Alert.alert('Not Available', 'This calendar type is not available on your device.');
      return;
    }

    if (status === 'connected' || status === 'available') {
      // If iOS, still need to check permission
      if (provider === 'ios') {
        try {
          const { status: currentStatus } = await Calendar.getCalendarPermissionsAsync();
          
          if (currentStatus === 'denied') {
            Alert.alert(
              'Calendar Access Required',
              'To use iCloud calendar, please enable calendar access in your device settings.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => Linking.openSettings() }
              ]
            );
            return;
          }
          
          if (currentStatus !== 'granted') {
            const { status: newStatus } = await Calendar.requestCalendarPermissionsAsync();
            if (newStatus !== 'granted') {
              Alert.alert('Permission Required', 'Calendar access is required to save events.');
              return;
            }
          }
        } catch (error) {
          Alert.alert('Error', 'Failed to check calendar permissions.');
          return;
        }
      }

      // Provider is ready to use
      completeProviderSelection(provider);
      onClose(provider);
      return;
    }

    if (status === 'needs_setup') {
      // Need to connect the account first (only for OAuth providers)
      if (provider === 'microsoft' || provider === 'google') {
        try {
          await signIn(provider);
          // After successful sign in, select this provider
          completeProviderSelection(provider);
          onClose(provider);
        } catch (error) {
          if (error instanceof Error && error.message === 'CANCELLED') {
            console.log(`👤 User cancelled ${provider} login`);
            return;
          }
          Alert.alert('Error', `Failed to connect ${provider}. Please try again.`);
        }
      }
    }
  };

  const renderProviderCard = (provider: CalendarProvider) => {
    const status = getProviderStatus(provider);
    const isDisabled = status === 'not_supported';
    const IconComponent = provider === 'ios' ? AppleIcon : provider === 'google' ? GmailIcon : OutlookIcon;
    const providerTitle = provider === 'ios' ? 'iCloud' : provider === 'google' ? 'Google Calendar' : 'Microsoft Outlook';

    return (
      <TouchableOpacity
        key={provider}
        style={[
          styles.providerCard,
          isDisabled && styles.disabledCard,
          selectedProvider === provider && styles.selectedCard,
        ]}
        onPress={() => handleProviderSelect(provider)}
        disabled={isDisabled || isLoading}
      >
        <View style={styles.providerHeader}>
          <View style={styles.providerIcon}>
            <IconComponent size={28} />
          </View>
          <View style={styles.providerInfo}>
            <Text style={[styles.providerTitle, isDisabled && styles.disabledText]}>
              {providerTitle}
            </Text>
            <Text style={[styles.providerDescription, isDisabled && styles.disabledText]}>
              {getProviderDescription(provider)}
            </Text>
          </View>
        </View>
        
        <View style={styles.providerStatus}>
          <Text style={[styles.statusText, { color: getProviderStatusColor(provider) }]}>
            {getProviderStatusText(provider)}
          </Text>
          {status === 'connected' || status === 'available' ? (
            <Check size={20} color={colors.success} />
          ) : status === 'needs_setup' ? (
            <Plus size={20} color={colors.secondary} />
          ) : (
            <AlertCircle size={20} color={colors.textSecondary} />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Choose Your Calendar</Text>
          <Text style={styles.subtitle}>
            Select where you'd like to save your events. You can change this later in Settings.
          </Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {(['ios', 'microsoft', 'google'] as CalendarProvider[]).map(renderProviderCard)}
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Don't worry, you can always add more calendar accounts or change your preference in Settings.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  providerCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: colors.borderLight,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  selectedCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  disabledCard: {
    opacity: 0.5,
  },
  providerHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  providerIcon: {
    width: 40,
    height: 40,
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  providerInfo: {
    flex: 1,
  },
  providerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  providerDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  disabledText: {
    color: colors.textSecondary,
  },
  providerStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
  },
  footerText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
}); 