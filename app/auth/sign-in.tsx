import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Calendar } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import Button from '@/components/Button';
import { AuthService } from '@/services/auth-service';
import useAuthStore from '@/store/auth-store';

export default function SignInScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuthStore();

  const handleBack = () => {
    router.back();
  };

  const handleMicrosoftSignIn = async () => {
    try {
      setIsLoading(true);
      await signIn('microsoft');
      Alert.alert('Success', 'Microsoft account connected successfully!');
      router.back();
    } catch (error) {
      // Don't show error alert for user cancellation
      if (error instanceof Error && error.message === 'CANCELLED') {
        console.log('👤 User cancelled Microsoft login');
        return; // Exit silently
      }
      
      console.error('Microsoft sign in error:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to connect Microsoft account');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      await signIn('google');
      Alert.alert('Success', 'Google account connected successfully!');
      router.back();
    } catch (error) {
      // Don't show error alert for user cancellation
      if (error instanceof Error && error.message === 'CANCELLED') {
        console.log('👤 User cancelled Google login');
        return; // Exit silently
      }
      
      console.error('Google sign in error:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to connect Google account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        
      <View style={styles.content}>
        <Calendar size={64} color={colors.primary} />
        <Text style={styles.title}>Connect Your Calendars</Text>
          <Text style={styles.subtitle}>
          Connect your Google or Microsoft account to access all your calendars and create events directly.
          </Text>

        <View style={styles.buttonContainer}>
          <Button
            title="Continue with Microsoft"
            onPress={handleMicrosoftSignIn}
            loading={isLoading}
            style={styles.microsoftButton}
            textStyle={styles.microsoftButtonText}
          />
          
          <Button
            title="Continue with Google"
            onPress={handleGoogleSignIn}
            loading={isLoading}
            variant="outline"
            style={styles.signInButton}
          />
        </View>
        </View>
        </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 20,
    left: 20,
    zIndex: 10,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
    marginTop: 24,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: '85%',
    marginBottom: 40,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
    gap: 16,
  },
  signInButton: {
    width: '100%',
  },
  microsoftButton: {
    width: '100%',
    backgroundColor: '#0078d4',
  },
  microsoftButtonText: {
    color: colors.background,
  },
});