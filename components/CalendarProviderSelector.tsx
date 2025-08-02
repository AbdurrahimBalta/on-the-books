import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { Check, Plus, X } from 'lucide-react-native';
import Svg, { Path, LinearGradient, Stop, Defs } from 'react-native-svg';
import { colors } from '@/constants/colors';
import useAuthStore from '@/store/auth-store';
import * as Calendar from 'expo-calendar';
import { Platform, Linking } from 'react-native';

// SVG Icon Components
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
    <Defs>
      <LinearGradient id="SVGID_1_" gradientUnits="userSpaceOnUse" x1="1128.4584" y1="811.0833" x2="1128.4584" y2="1.9982">
        <Stop offset="0" stopColor="#35B8F1"/>
        <Stop offset="1" stopColor="#28A8EA"/>
      </LinearGradient>
      <LinearGradient id="SVGID_2_" gradientUnits="userSpaceOnUse" x1="162.7469" y1="1383.0741" x2="774.0864" y2="324.2592">
        <Stop offset="0" stopColor="#1784D9"/>
        <Stop offset="0.5" stopColor="#107AD5"/>
        <Stop offset="1" stopColor="#0A63C9"/>
      </LinearGradient>
    </Defs>
    <Path fill="url(#SVGID_1_)" d="M1811.58,927.593l-0.809,0.426l-634.492,356.848c-2.768,1.703-5.578,3.321-8.517,4.769c-10.777,5.132-22.481,8.029-34.407,8.517l-34.663-20.27c-2.929-1.47-5.773-3.105-8.517-4.897L447.167,906.003h-0.298l-21.036-11.753v722.384c0.328,48.196,39.653,87.006,87.849,86.7h1230.914c0.724,0,1.363-0.341,2.129-0.341c10.18-0.651,20.216-2.745,29.808-6.217c4.145-1.756,8.146-3.835,11.966-6.217c2.853-1.618,7.75-5.152,7.75-5.152c21.814-16.142,34.726-41.635,34.833-68.772V894.25C1831.068,908.067,1823.616,920.807,1811.58,927.593z"/>
    <Path fill="#1490DF" d="M1811.58,927.593l-0.809,0.468l-634.492,356.848c-2.768,1.703-5.578,3.321-8.517,4.769c-24.641,12.038-53.457,12.038-78.098,0c-2.918-1.445-5.76-3.037-8.517-4.769L446.657,928.061l-0.766-0.468c-12.25-6.642-19.93-19.409-20.057-33.343v722.384c0.305,48.188,39.616,87.004,87.803,86.7c0.001,0,0.002,0,0.004,0h1229.636c48.188,0.307,87.5-38.509,87.807-86.696c0-0.001,0-0.002,0-0.004V894.25C1831.068,908.067,1823.616,920.807,1811.58,927.593z"/>
    <Path fill="#28A8EA" d="M514.833,1703.333h1228.316c18.901,0.096,37.335-5.874,52.59-17.033l-697.089-408.331c-2.929-1.47-5.773-3.105-8.517-4.897L447.125,906.088h-0.298l-20.993-11.838v719.914C425.786,1663.364,465.632,1703.286,514.833,1703.333C514.832,1703.333,514.832,1703.333,514.833,1703.333z"/>
    <Path fill="url(#SVGID_2_)" d="M78.055,383.25h780.723c43.109,0,78.055,34.947,78.055,78.055v780.723c0,43.109-34.946,78.055-78.055,78.055H78.055c-43.109,0-78.055-34.947-78.055-78.055V461.305C0,418.197,34.947,383.25,78.055,383.25z"/>
    <Path fill="#FFFFFF" d="M243.96,710.631c19.238-40.988,50.29-75.289,89.17-98.495c43.057-24.651,92.081-36.94,141.675-35.515c45.965-0.997,91.321,10.655,131.114,33.683c37.414,22.312,67.547,55.004,86.742,94.109c20.904,43.09,31.322,90.512,30.405,138.396c1.013,50.043-9.706,99.628-31.299,144.783c-19.652,40.503-50.741,74.36-89.425,97.388c-41.327,23.734-88.367,35.692-136.011,34.578c-46.947,1.133-93.303-10.651-134.01-34.067c-37.738-22.341-68.249-55.07-87.892-94.28c-21.028-42.467-31.57-89.355-30.745-136.735C212.808,804.859,223.158,755.686,243.96,710.631z M339.006,941.858c10.257,25.912,27.651,48.385,50.163,64.812c22.93,16.026,50.387,24.294,78.353,23.591c29.783,1.178,59.14-7.372,83.634-24.358c22.227-16.375,39.164-38.909,48.715-64.812c10.677-28.928,15.946-59.572,15.543-90.404c0.33-31.127-4.623-62.084-14.649-91.554c-8.855-26.607-25.246-50.069-47.182-67.537c-23.88-17.79-53.158-26.813-82.91-25.55c-28.572-0.74-56.644,7.593-80.184,23.804c-22.893,16.496-40.617,39.168-51.1,65.365c-23.255,60.049-23.376,126.595-0.341,186.728L339.006,941.858z"/>
    <Path fill="#50D9FF" d="M1362.667,255.5h383.25v383.25h-383.25V255.5z"/>
  </Svg>
);

type CalendarProvider = 'ios' | 'microsoft' | 'google';

interface CalendarProviderSelectorProps {
  selectedProvider: CalendarProvider | undefined;
  onSelectProvider: (provider: CalendarProvider) => void;
}

export default function CalendarProviderSelector({
  selectedProvider,
  onSelectProvider,
}: CalendarProviderSelectorProps) {
  const { connectedAccounts, signIn, isLoading } = useAuthStore();
  const [showProviderModal, setShowProviderModal] = useState(false);

  const getProviderIconComponent = (provider: CalendarProvider) => {
    switch (provider) {
      case 'ios': return AppleIcon;
      case 'microsoft': return OutlookIcon;
      case 'google': return GmailIcon;
      default: return AppleIcon;
    }
  };

  const getProviderTitle = (provider: CalendarProvider) => {
    switch (provider) {
      case 'ios': return 'iCloud';
      case 'microsoft': return 'Microsoft Outlook';
      case 'google': return 'Google Calendar';
      default: return provider;
    }
  };

  const getProviderDescription = (provider: CalendarProvider) => {
    switch (provider) {
      case 'ios': return 'Save to iCloud calendar';
      case 'microsoft': return 'Save to Microsoft Outlook';
      case 'google': return 'Save to Google Calendar';
      default: return '';
    }
  };

  const isProviderAvailable = (provider: CalendarProvider) => {
    if (provider === 'ios') return true; // iOS calendar always available
    
    return connectedAccounts.some(account => account.user.provider === provider);
  };

  const getAvailableProviders = () => {
    const providers: CalendarProvider[] = [];
    
    // Connected accounts'ları ekle
    connectedAccounts.forEach(account => {
      if (account.user.provider === 'microsoft' || account.user.provider === 'google') {
        providers.push(account.user.provider as CalendarProvider);
      }
    });
    
    return providers;
  };

  const handleProviderConnect = async (provider: CalendarProvider) => {
    if (provider === 'ios') {
      if (Platform.OS === 'ios') {
        try {
          // Check calendar permission
          const { status: currentStatus } = await Calendar.getCalendarPermissionsAsync();
          
          if (currentStatus === 'denied') {
            Alert.alert(
              'Calendar Access Denied', 
              'Calendar access was previously denied. Please go to Settings → Privacy & Security → Calendars and enable access for this app.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => Linking.openSettings() }
              ]
            );
            return;
          }
          
          if (currentStatus !== 'granted') {
            const { status } = await Calendar.requestCalendarPermissionsAsync();
            if (status !== 'granted') {
              Alert.alert('Permission Required', 'Calendar permission is required to create events. Please allow access to continue.');
              return;
            }
          }
          
          onSelectProvider(provider);
          setShowProviderModal(false);
        } catch (error) {
          Alert.alert('Error', error instanceof Error ? error.message : 'Failed to access calendar');
        }
      } else {
        Alert.alert('Not Available', 'iCloud calendar is only available on iOS devices');
      }
      return;
    }

    try {
      await signIn(provider);
      onSelectProvider(provider);
      setShowProviderModal(false);
      Alert.alert('Success', `${getProviderTitle(provider)} connected successfully!`);
    } catch (error) {
      // Don't show error alert for user cancellation
      if (error instanceof Error && error.message === 'CANCELLED') {
        console.log(`👤 User cancelled ${provider} login`);
        return; // Exit silently
      }
      
      Alert.alert('Error', error instanceof Error ? error.message : `Failed to connect ${getProviderTitle(provider)}`);
    }
  };

  const availableProviders = getAvailableProviders();
  const allProviders: CalendarProvider[] = ['ios', 'microsoft', 'google'];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Choose Calendar</Text>
      
      {selectedProvider ? (
        <View style={styles.selectedProviderContainer}>
          {/* Show selected provider with + button */}
          <View style={styles.selectedProviderCard}>
            <View style={styles.providerItemLeft}>
              <View style={styles.providerIcon}>
                {React.createElement(getProviderIconComponent(selectedProvider), { size: 24 })}
              </View>
              <View style={styles.providerInfo}>
                <Text style={styles.providerTitle}>
                  {getProviderTitle(selectedProvider)}
                </Text>
                <Text style={styles.providerDescription}>
                  {getProviderDescription(selectedProvider)}
                </Text>
              </View>
            </View>
            
            <View style={styles.selectedProviderActions}>
              <Check size={20} color={colors.primary} />
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowProviderModal(true)}
              >
                <Plus size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.noProviderButton}
          onPress={() => setShowProviderModal(true)}
        >
          <Plus size={24} color={colors.primary} />
          <Text style={styles.noProviderText}>Connect a calendar to save your event</Text>
        </TouchableOpacity>
      )}

      {/* Provider Selection Modal */}
      <Modal
        visible={showProviderModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowProviderModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowProviderModal(false)}
        >
          <TouchableOpacity 
            style={styles.modalContainer}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Connect Calendar</Text>
            </View>
            
            <View style={styles.modalContent}>
              {allProviders.map((provider) => {
                const IconComponent = getProviderIconComponent(provider);
                
                return (
                  <TouchableOpacity
                    key={provider}
                    style={styles.modalProviderItem}
                    onPress={() => handleProviderConnect(provider)}
                    disabled={isLoading}
                  >
                    <View style={styles.providerItemLeft}>
                      <View style={styles.providerIcon}>
                        <IconComponent size={24} />
                      </View>
                      <View style={styles.providerInfo}>
                        <Text style={styles.providerTitle}>
                          {getProviderTitle(provider)}
                        </Text>
                        <Text style={styles.providerDescription}>
                          {provider === 'ios'
                            ? 'Uses your device calendar'
                            : getProviderDescription(provider)
                          }
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
  providersList: {
    gap: 8,
  },
  providerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedProviderItem: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
    borderWidth: 2,
  },
  selectedProviderContainer: {
    marginBottom: 8,
  },
  selectedProviderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  selectedProviderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unavailableProviderItem: {
    opacity: 0.5,
    backgroundColor: colors.border,
  },
  providerItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  providerIcon: {
    width: 24,
    height: 24,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  providerInfo: {
    flex: 1,
  },
  providerTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  providerDescription: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  unavailableText: {
    color: colors.textSecondary,
    opacity: 0.7,
  },
  // Add Provider Styles
  addProviderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    gap: 8,
  },
  addProviderText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
  },
  // No Provider Styles
  noProviderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    gap: 12,
  },
  noProviderText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    flex: 1,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  modalContent: {
    padding: 20,
  },
  modalProviderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  comingSoonBadge: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    backgroundColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
}); 