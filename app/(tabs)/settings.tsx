import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Switch, 
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { 
  Bell, 
  User, 
  Shield, 
  HelpCircle,
  ChevronRight,
  Plus,
  Check,
  Calendar,
  Settings as SettingsIcon,
  X,
} from 'lucide-react-native';
import Svg, { Path, LinearGradient, Stop, Defs } from 'react-native-svg';
import { colors } from '@/constants/colors';
import * as CalendarAPI from 'expo-calendar';
import { Linking } from 'react-native';

import useAuthStore from '@/store/auth-store';
import useCalendarStore from '@/store/calendar-store';
import useOnboardingStore from '@/store/onboarding-store';

// SVG Icon Components
const AppleIcon = ({ size = 20 }: { size?: number }) => (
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

const GoogleIcon = ({ size = 20 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="52 42 88 66" fill="none">
    <Path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/>
    <Path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/>
    <Path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/>
    <Path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/>
    <Path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/>
  </Svg>
);

const MicrosoftIcon = ({ size = 20 }: { size?: number }) => (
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

export default function SettingsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [iOSCalendarAvailable, setIOSCalendarAvailable] = React.useState(false);
  const [calendarPermissionStatus, setCalendarPermissionStatus] = React.useState<string>('');
  const { connectedAccounts, signIn, signOut } = useAuthStore();
  const { defaultCalendarId, hasPermission, checkSetupStatus } = useCalendarStore();
  const { resetOnboarding, hasSelectedDefaultProvider, defaultProvider } = useOnboardingStore();
  
  // Provider-specific loading states
  const [microsoftLoading, setMicrosoftLoading] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);
  
  // Debug loading state
  
  // Check iOS calendar status
  React.useEffect(() => {
    checkIOSCalendarStatus();
  }, []);

  const checkIOSCalendarStatus = async () => {
    if (Platform.OS !== 'ios') return;
    
    try {
      const { status } = await CalendarAPI.getCalendarPermissionsAsync();
             setCalendarPermissionStatus(status);
      setIOSCalendarAvailable(status === 'granted');
    } catch (error) {
      console.log('Could not check iOS calendar status:', error);
      setIOSCalendarAvailable(false);
    }
  };

  const handleEnableIOSCalendar = async () => {
    if (Platform.OS !== 'ios') {
      Alert.alert('Not Available', 'iOS Calendar is only available on iOS devices');
      return;
    }

    try {
      if (calendarPermissionStatus === 'denied') {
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

      const { status } = await CalendarAPI.requestCalendarPermissionsAsync();
      if (status === 'granted') {
        setCalendarPermissionStatus(status);
        setIOSCalendarAvailable(true);
        await checkSetupStatus();
        Alert.alert('Success', 'iOS Calendar access granted!');
      } else {
        Alert.alert('Permission Required', 'Calendar permission is required to save events to iOS Calendar.');
      }
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to enable iOS Calendar');
    }
  };

  const handleDisableIOSCalendar = () => {
    Alert.alert(
      'Disable iOS Calendar',
      'To disable iOS Calendar access, please go to Settings → Privacy & Security → Calendars and turn off access for this app.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() }
      ]
    );
  };

  // DISABLED: Auto-reset was interfering with OAuth flows
  // React.useEffect(() => {
  //   if (isLoading) {
  //     console.log('⚠️ Detected stuck loading state, resetting...');
  //     setTimeout(() => {
  //       const { setLoading } = useAuthStore.getState();
  //       setLoading(false);
  //     }, 5000);
  //   }
  // }, [isLoading]);

  const handleConnectMicrosoft = async () => {
    console.log('🔍 Connect Microsoft clicked, microsoftLoading:', microsoftLoading);
    if (microsoftLoading) return; // Prevent double tap
    
    setMicrosoftLoading(true);
    try {
      await signIn('microsoft');
      Alert.alert('Success', 'Microsoft account connected successfully!');
    } catch (error) {
      // Don't show error alert for user cancellation
      if (error instanceof Error && error.message === 'CANCELLED') {
        console.log('👤 User cancelled Microsoft login');
        return; // Exit silently
      }
      
      console.error('❌ Microsoft connect error:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to connect Microsoft account');
    } finally {
      setMicrosoftLoading(false);
    }
  };

  const handleConnectGoogle = async () => {
    if (googleLoading) return; // Prevent double tap
    
    setGoogleLoading(true);
    try {
      await signIn('google');
      Alert.alert('Success', 'Google account connected successfully!');
    } catch (error) {
      // Don't show error alert for user cancellation
      if (error instanceof Error && error.message === 'CANCELLED') {
        console.log('👤 User cancelled Google login');
        return; // Exit silently
      }
      
      console.error('❌ Google connect error:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to connect Google account');
    } finally {
      setGoogleLoading(false);
    }
  };

  // DEBUG: Cache temizleme fonksiyonu
  const handleClearCache = async () => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage');
      await AsyncStorage.clear();
      Alert.alert('Success', 'App cache cleared! Please restart the app.');
    } catch (error) {
      Alert.alert('Error', 'Failed to clear cache');
    }
  };

  // DEBUG: Permission force reset
  const handleForcePermissionCheck = async () => {
    if (Platform.OS !== 'ios') return;
    
    try {
      // Force permission re-check
      const { status } = await CalendarAPI.getCalendarPermissionsAsync();
      console.log('🔍 Current permission status:', status);
      
      setCalendarPermissionStatus(status);
      setIOSCalendarAvailable(status === 'granted');
      
      if (status === 'denied') {
        Alert.alert(
          'Permission Denied (Cache Issue)',
          'iOS shows permission as denied even though you granted it. This is a cache issue.\n\nSolutions:\n1. Delete and reinstall Expo Go\n2. Or manually toggle permission in iOS Settings',
          [
            { text: 'Open iOS Settings', onPress: () => Linking.openSettings() },
            { text: 'OK', style: 'cancel' }
          ]
        );
      } else if (status === 'granted') {
        Alert.alert('Success', 'Permission is granted! Try creating an event now.');
      } else {
        Alert.alert('Debug Info', `Current permission status: ${status}`);
      }
    } catch (error) {
      console.error('Permission check error:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Permission check failed');
    }
  };

  // DEBUG: Force permission re-request
  const handleForceRequestPermission = async () => {
    if (Platform.OS !== 'ios') return;
    
    try {
      Alert.alert(
        'Force Permission Request',
        'This will force iOS to show the permission dialog again. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Force Request', 
            onPress: async () => {
              try {
                const { status } = await CalendarAPI.requestCalendarPermissionsAsync();
                console.log('🔍 Forced permission request result:', status);
                
                setCalendarPermissionStatus(status);
                setIOSCalendarAvailable(status === 'granted');
                
                Alert.alert('Result', `Permission request result: ${status}`);
              } catch (error) {
                Alert.alert('Error', error instanceof Error ? error.message : 'Permission request failed');
              }
            }
          }
        ]
      );
    } catch (error) {
      console.error('Force permission request error:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to force request permission');
    }
  };

  // DEBUG: Reset onboarding
  const handleResetOnboarding = () => {
    Alert.alert(
      'Reset Onboarding',
      'This will reset your calendar provider selection and show the onboarding screen again. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: () => {
            resetOnboarding();
            Alert.alert('Success', 'Onboarding reset! The provider selection will show again when you create an event.');
          }
        }
      ]
    );
  };

  const handleDisconnectAccount = (userId: string, provider: string) => {
    Alert.alert(
      'Disconnect Account',
      `Are you sure you want to disconnect your ${provider} account?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Disconnect', 
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(userId);
              Alert.alert('Success', `${provider} account disconnected successfully!`);
            } catch (error) {
              Alert.alert('Error', error instanceof Error ? error.message : 'Failed to disconnect account');
            }
          }
        }
      ]
    );
  };

  const getProviderIconComponent = (provider: string) => {
    switch (provider) {
      case 'google': return GoogleIcon;
      case 'microsoft': return MicrosoftIcon;
      case 'icloud': return AppleIcon;
      default: return MicrosoftIcon;
    }
  };

  const getProviderDisplayName = (provider: string) => {
    switch (provider) {
      case 'google': return 'Google';
      case 'microsoft': return 'Microsoft';
      case 'icloud': return 'iCloud';
      default: return provider;
    }
  };

  const renderSettingItem = (
    icon: React.ReactNode,
    title: string,
    rightElement?: React.ReactNode,
    onPress?: () => void,
  ) => (
    <TouchableOpacity 
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingItemLeft}>
        {icon}
        <Text style={styles.settingItemTitle}>{title}</Text>
      </View>
      <View style={styles.settingItemRight}>
        {rightElement || <ChevronRight size={20} color={colors.textSecondary} />}
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>

      <View style={styles.settingsSection}>
        <Text style={styles.sectionTitle}>Connected Accounts</Text>
        
        {/* iOS Calendar Section */}
        {Platform.OS === 'ios' && (
          <View style={styles.connectedAccountItem}>
            <View style={styles.accountLeft}>
              <View style={styles.providerIconContainer}>
                <AppleIcon size={20} />
              </View>
              <View style={styles.accountInfo}>
                <Text style={styles.accountName}>iOS Calendar</Text>
                <Text style={styles.accountEmail}>
                  {iOSCalendarAvailable ? 'Connected to native calendar' : 'Not connected'}
                </Text>
              </View>
            </View>
            <View style={styles.accountRight}>
              {iOSCalendarAvailable ? (
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleDisableIOSCalendar}
                >
                  <SettingsIcon size={16} color={colors.textSecondary} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.actionButton, styles.connectButton]}
                  onPress={handleEnableIOSCalendar}
                >
                  <Text style={styles.connectButtonText}>Connect</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        
        {/* OAuth Accounts */}
        {connectedAccounts.map((account) => {
          const IconComponent = getProviderIconComponent(account.user.provider);
          return (
            <TouchableOpacity
              key={account.user.id}
              style={styles.connectedAccountItem}
              onPress={() => handleDisconnectAccount(account.user.id, getProviderDisplayName(account.user.provider))}
            >
              <View style={styles.accountLeft}>
                <View style={styles.providerIconContainer}>
                  <IconComponent size={20} />
                </View>
                <View style={styles.accountInfo}>
                  <Text style={styles.accountName}>{account.user.name}</Text>
                  <Text style={styles.accountEmail}>{account.user.email}</Text>
                </View>
              </View>
              <View style={styles.accountRight}>
                {account.isDefault && (
                  <Text style={styles.defaultBadge}>Default</Text>
                )}
                <Check size={16} color={colors.success} />
              </View>
            </TouchableOpacity>
          );
        })}
        
        <View style={styles.connectButtonsContainer}>
          <TouchableOpacity
            style={[
              styles.connectButton,
              microsoftLoading && styles.disabledButton
            ]}
            onPress={handleConnectMicrosoft}
            disabled={microsoftLoading}
          >
            <View style={styles.connectButtonIcon}>
              <MicrosoftIcon size={20} />
            </View>
            <Text style={styles.connectButtonText}>
              Connect Microsoft {microsoftLoading ? '(Loading...)' : ''}
            </Text>
            <Plus size={16} color={colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.connectButton,
              googleLoading && styles.disabledButton
            ]}
            onPress={handleConnectGoogle}
            disabled={googleLoading}
          >
            <View style={styles.connectButtonIcon}>
              <GoogleIcon size={20} />
            </View>
            <Text style={styles.connectButtonText}>
              Connect Google {googleLoading ? '(Loading...)' : ''}
            </Text>
            <Plus size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.sectionTitle}>App Settings</Text>
        
        {renderSettingItem(
          <Bell size={20} color={colors.primary} style={styles.settingIcon} />,
          'Notifications',
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: colors.border, true: colors.primaryLight }}
            thumbColor={notificationsEnabled ? colors.primary : colors.textSecondary}
          />
        )}
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        {renderSettingItem(
          <User size={20} color={colors.primary} style={styles.settingIcon} />,
          'Profile'
        )}
        
        {renderSettingItem(
          <Shield size={20} color={colors.primary} style={styles.settingIcon} />,
          'Privacy & Security'
        )}
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.sectionTitle}>Support</Text>
        
        {renderSettingItem(
          <HelpCircle size={20} color={colors.primary} style={styles.settingIcon} />,
          'Help & Feedback'
        )}
      </View>

      {/* DEBUG Section - Only show in development */}
      {__DEV__ && (
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Debug (Development Only)</Text>
          
          {renderSettingItem(
            <SettingsIcon size={20} color={colors.error} style={styles.settingIcon} />,
            'Clear App Cache',
            undefined,
            handleClearCache
          )}
          
          {Platform.OS === 'ios' && renderSettingItem(
            <Calendar size={20} color={colors.secondary} style={styles.settingIcon} />,
            `Permission Check (${calendarPermissionStatus})`,
            undefined,
            handleForcePermissionCheck
          )}
          
          {Platform.OS === 'ios' && renderSettingItem(
            <Plus size={20} color={colors.success} style={styles.settingIcon} />,
            'Force Request Permission',
            undefined,
            handleForceRequestPermission
          )}
          
          {renderSettingItem(
            <X size={20} color={colors.error} style={styles.settingIcon} />,
            `Reset Onboarding (${hasSelectedDefaultProvider ? defaultProvider : 'not set'})`,
            undefined,
            handleResetOnboarding
          )}
        </View>
      )}

      <Text style={styles.versionText}>Version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  infoSection: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  infoText: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
    fontWeight: '400',
  },
  settingsSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 4,
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    marginRight: 16,
  },
  settingItemTitle: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },
  settingItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  versionText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },

  // Connected Accounts Styles
  connectedAccountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  accountLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  providerIconContainer: {
    width: 32,
    height: 32,
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  accountEmail: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  accountRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  defaultBadge: {
    fontSize: 12,
    color: colors.success,
    fontWeight: '600',
    backgroundColor: colors.pastelGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  noAccountsContainer: {
    backgroundColor: colors.card,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  noAccountsText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '400',
  },
  connectButtonsContainer: {
    gap: 12,
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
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
  connectButtonIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  connectButtonText: {
    fontSize: 16,
    color: colors.text,
    flex: 1,
    marginLeft: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
});