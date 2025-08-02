import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as AppleAuthentication from 'expo-apple-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { User } from '@/types';

// Register for the authentication callback
WebBrowser.maybeCompleteAuthSession();

// Configuration for Google OAuth
const googleConfig = {
  clientId: "32601991862-5rhgq0kue698i6t5l9ttblnjalpop9vui.apps.googleusercontent.com",
  redirectUri: 'https://auth.expo.io/@anonymous/on-the-books-calendar',
  scopes: [
    'profile',
    'email',
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/contacts.readonly', // Added contacts permission
  ],
};

// Debug environment variables (remove in production)
// console.log('🔍 Environment Variables Debug:');
// console.log('EXPO_PUBLIC_MICROSOFT_CLIENT_ID:', process.env.EXPO_PUBLIC_MICROSOFT_CLIENT_ID);

// Configuration for Microsoft OAuth - FORCE UNIFIED APP SCHEME
const getMicrosoftRedirectUri = () => {
  // Force unified app scheme to match Azure AD configuration
  const redirectUri = 'onthebooks://auth/microsoft';
  
  console.log('🔗 Microsoft redirect URI:', redirectUri);
  console.log('📱 Platform:', Platform.OS);
  console.log('🔄 Using hardcoded unified app scheme');
  
  return redirectUri;
};

const microsoftConfig = {
  clientId: 'e51ce8bd-be14-4315-ab57-a68aa9618130',
  get redirectUri() {
    return getMicrosoftRedirectUri();
  },
  scopes: [
    'openid',
    'profile',
    'email',
    'offline_access',
    'https://graph.microsoft.com/calendars.readwrite',
    'https://graph.microsoft.com/user.read',
    'https://graph.microsoft.com/contacts.read',
  ],
};

/**
 * Service for handling authentication with various providers
 */
export const AuthService = {
  /**
   * Sign in with Google OAuth
   */
  signInWithGoogle: async (): Promise<User> => {
    try {
      console.log('🚀 Google sign-in started');
      console.log('📋 Google Config:', {
        clientId: googleConfig.clientId,
        redirectUri: googleConfig.redirectUri,
        scopes: googleConfig.scopes
      });
      
      const discovery = await AuthSession.fetchDiscoveryAsync('https://accounts.google.com');
      console.log('✅ Google discovery endpoint fetched');
      
      const request = new AuthSession.AuthRequest({
        clientId: googleConfig.clientId as string,
        scopes: googleConfig.scopes,
        redirectUri: googleConfig.redirectUri,
        usePKCE: true,
        responseType: AuthSession.ResponseType.Code,
      });
      
      console.log('📝 Auth request created');

      const result = await request.promptAsync(discovery);

      if (result.type === 'success') {
        console.log('✅ Google auth successful');
      } else if (result.type === 'cancel') {
        console.log('👤 User cancelled Google authentication');
        throw new Error('CANCELLED');
      } else {
        console.log('❌ Google auth failed:', result);
        throw new Error('Google authentication failed');
      }

      // Exchange code for tokens
      const tokenResult = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          code: result.params.code,
          client_id: googleConfig.clientId as string,
          redirect_uri: googleConfig.redirectUri,
          grant_type: 'authorization_code',
          code_verifier: request.codeVerifier || '',
        }).toString(),
      });

      const tokenData = await tokenResult.json();
      
      if (!tokenData.access_token) {
        throw new Error('Failed to get access token from Google');
      }

      // Store tokens
      await AsyncStorage.setItem('google_access_token', tokenData.access_token);
      if (tokenData.refresh_token) {
        await AsyncStorage.setItem('google_refresh_token', tokenData.refresh_token);
      }
      await AsyncStorage.setItem('google_token_expiry', (Date.now() + tokenData.expires_in * 1000).toString());

      // Get user profile
      const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      const userInfo = await userInfoResponse.json();

      // Create user object
      const user: User = {
        id: userInfo.id,
        name: userInfo.name,
        email: userInfo.email,
        photoUrl: userInfo.picture,
        provider: 'google',
      };

      return user;
    } catch (error) {
      // Handle cancellation gracefully without error logging
      if (error instanceof Error && error.message === 'CANCELLED') {
        console.log('👤 User cancelled Google login');
        throw error; // Still throw so the caller can handle it
      }
      
      console.error('❌ Error signing in with Google:', error);
      throw error;
    }
  },

  /**
   * Sign in with Apple
   */
  signInWithApple: async (): Promise<User> => {
    try {
      if (Platform.OS !== 'ios') {
        throw new Error('Apple authentication is only available on iOS devices');
      }

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      // Store the credential
      await AsyncStorage.setItem('apple_credential', JSON.stringify(credential));

      // Create user object
      const user: User = {
        id: credential.user,
        name: credential.fullName?.givenName 
          ? `${credential.fullName.givenName} ${credential.fullName.familyName || ''}`
          : 'Apple User',
        email: credential.email || `private-${credential.user.substring(0, 8)}@privaterelay.appleid.com`,
        provider: 'icloud',
      };

      return user;
    } catch (error) {
      // Properly type check the error before accessing properties
      if (error instanceof Error) {
        if ('code' in error && (error as any).code === 'ERR_CANCELED') {
          console.log('👤 User cancelled Apple authentication');
          throw new Error('CANCELLED');
        }
        
        // Handle other cancellation cases
        if (error.message === 'CANCELLED') {
          console.log('👤 User cancelled Apple login');
          throw error; // Still throw so the caller can handle it
        }
        
        console.error('❌ Error signing in with Apple:', error);
        throw error;
      } else {
        console.error('❌ Apple sign in error:', error);
        throw new Error('Apple authentication failed');
      }
    }
  },

  /**
   * Sign in with Microsoft
   */
  signInWithMicrosoft: async (): Promise<User> => {
    try {
      console.log('🚀 Microsoft sign-in started');
      
      // Validate configuration
      if (!microsoftConfig.clientId || microsoftConfig.clientId === 'YOUR_MICROSOFT_CLIENT_ID') {
        throw new Error('Microsoft Client ID is not configured properly. Please check your .env file.');
      }
      
      console.log('✅ Microsoft Client ID validated:', microsoftConfig.clientId);
      console.log('🔗 Using redirect URI:', microsoftConfig.redirectUri);
      
      const discovery = await AuthSession.fetchDiscoveryAsync('https://login.microsoftonline.com/common/v2.0');
      console.log('✅ Microsoft discovery endpoint fetched');
      
      const request = new AuthSession.AuthRequest({
        clientId: microsoftConfig.clientId,
        scopes: microsoftConfig.scopes,
        redirectUri: microsoftConfig.redirectUri,
        usePKCE: true,
        responseType: AuthSession.ResponseType.Code,
      });
      
      console.log('📋 Auth request created with scopes:', microsoftConfig.scopes);
      console.log('🔐 Opening Microsoft login...');

      const result = await request.promptAsync(discovery);
      
      console.log('📝 Auth result:', result.type);
      
      if (result.type === 'success') {
        console.log('✅ Auth successful, received authorization code');
      } else if (result.type === 'cancel') {
        console.log('👤 User cancelled Microsoft authentication');
        throw new Error('CANCELLED');
      } else {
        console.log('❌ Auth failed:', result);
        throw new Error('Microsoft authentication failed');
      }

      // Exchange code for tokens
      console.log('🔄 Exchanging authorization code for tokens...');
      const tokenResult = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          code: result.params.code,
          client_id: microsoftConfig.clientId,
          redirect_uri: microsoftConfig.redirectUri,
          grant_type: 'authorization_code',
          code_verifier: request.codeVerifier || '',
        }).toString(),
      });

      const tokenData = await tokenResult.json();
      console.log('📊 Token response status:', tokenResult.status);
      
      if (!tokenData.access_token) {
        console.log('❌ Token error:', tokenData);
        throw new Error('Failed to get access token from Microsoft');
      }
      
      console.log('✅ Access token received successfully');

      // Store tokens
      await AsyncStorage.setItem('microsoft_access_token', tokenData.access_token);
      if (tokenData.refresh_token) {
        await AsyncStorage.setItem('microsoft_refresh_token', tokenData.refresh_token);
      }
      await AsyncStorage.setItem('microsoft_token_expiry', (Date.now() + tokenData.expires_in * 1000).toString());

      // Get user profile
      console.log('👤 Fetching user profile from Microsoft Graph...');
      const userInfoResponse = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      const userInfo = await userInfoResponse.json();
      console.log('👤 User profile received:', {
        id: userInfo.id,
        name: userInfo.displayName,
        email: userInfo.mail || userInfo.userPrincipalName
      });

      // Create user object
      const user: User = {
        id: userInfo.id,
        name: userInfo.displayName,
        email: userInfo.mail || userInfo.userPrincipalName,
        photoUrl: null, // Microsoft Graph requires additional call to get photo
        provider: 'microsoft',
      };

      console.log('🎉 Microsoft sign-in completed successfully!');
      return user;
    } catch (error) {
      // Handle cancellation gracefully without error logging
      if (error instanceof Error && error.message === 'CANCELLED') {
        console.log('👤 User cancelled Microsoft login');
        throw error; // Still throw so the caller can handle it
      }
      
      console.error('❌ Error signing in with microsoft:', error);
      throw error;
    }
  },

  /**
   * Refresh Google access token
   */
  refreshGoogleToken: async (): Promise<string | null> => {
    try {
      const refreshToken = await AsyncStorage.getItem('google_refresh_token');
      
      if (!refreshToken) {
        return null;
      }

      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: googleConfig.clientId as string,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        }).toString(),
      });

      const data = await response.json();
      
      if (!data.access_token) {
        throw new Error('Failed to refresh Google token');
      }

      // Update stored token
      await AsyncStorage.setItem('google_access_token', data.access_token);
      await AsyncStorage.setItem('google_token_expiry', (Date.now() + data.expires_in * 1000).toString());

      return data.access_token;
    } catch (error) {
      console.error('Error refreshing Google token:', error);
      return null;
    }
  },

  /**
   * Refresh Microsoft access token
   */
  refreshMicrosoftToken: async (): Promise<string | null> => {
    try {
      const refreshToken = await AsyncStorage.getItem('microsoft_refresh_token');
      
      if (!refreshToken) {
        return null;
      }

      const response = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: microsoftConfig.clientId,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        }).toString(),
      });

      const data = await response.json();
      
      if (!data.access_token) {
        throw new Error('Failed to refresh Microsoft token');
      }

      // Update stored token
      await AsyncStorage.setItem('microsoft_access_token', data.access_token);
      await AsyncStorage.setItem('microsoft_token_expiry', (Date.now() + data.expires_in * 1000).toString());

      return data.access_token;
    } catch (error) {
      console.error('Error refreshing Microsoft token:', error);
      return null;
    }
  },

  /**
   * Get current access token for a provider
   */
  getAccessToken: async (provider: 'google' | 'microsoft'): Promise<string | null> => {
    try {
      const tokenKey = `${provider}_access_token`;
      const expiryKey = `${provider}_token_expiry`;
      
      const accessToken = await AsyncStorage.getItem(tokenKey);
      const tokenExpiry = await AsyncStorage.getItem(expiryKey);
      
      if (!accessToken) {
        return null;
      }

      // Check if token is expired
      if (tokenExpiry && parseInt(tokenExpiry) < Date.now()) {
        // Token is expired, refresh it
        if (provider === 'google') {
          return await AuthService.refreshGoogleToken();
        } else if (provider === 'microsoft') {
          return await AuthService.refreshMicrosoftToken();
        }
      }

      return accessToken;
    } catch (error) {
      console.error(`Error getting ${provider} access token:`, error);
      return null;
    }
  },

  /**
   * Sign out from a specific provider
   */
  signOutProvider: async (provider: 'google' | 'icloud' | 'microsoft'): Promise<void> => {
    try {
      switch (provider) {
        case 'google':
          await AsyncStorage.multiRemove([
            'google_access_token',
            'google_refresh_token',
            'google_token_expiry',
          ]);
          break;
        case 'microsoft':
          await AsyncStorage.multiRemove([
            'microsoft_access_token',
            'microsoft_refresh_token',
            'microsoft_token_expiry',
          ]);
          break;
        case 'icloud':
          await AsyncStorage.removeItem('apple_credential');
          break;
      }
    } catch (error) {
      console.error(`Error signing out from ${provider}:`, error);
      throw error;
    }
  },

  /**
   * Sign out from all providers
   */
  signOut: async (): Promise<void> => {
    try {
      // Clear all auth tokens
      const keys = [
        'google_access_token',
        'google_refresh_token',
        'google_token_expiry',
        'microsoft_access_token',
        'microsoft_refresh_token',
        'microsoft_token_expiry',
        'apple_credential',
      ];
      
      await AsyncStorage.multiRemove(keys);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  },
};

/**
 * Microsoft Graph API Service
 */
export const MicrosoftGraphService = {
  /**
   * Get Microsoft calendars
   */
  getCalendars: async (): Promise<any[]> => {
    try {
      const accessToken = await AuthService.getAccessToken('microsoft');
      if (!accessToken) {
        throw new Error('No Microsoft access token available');
      }

      const response = await fetch('https://graph.microsoft.com/v1.0/me/calendars', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return data.value || [];
    } catch (error) {
      console.error('Error fetching Microsoft calendars:', error);
      throw error;
    }
  },

  /**
   * Create event in Microsoft calendar
   */
  createEvent: async (eventData: any, calendarId?: string): Promise<any> => {
    try {
      const accessToken = await AuthService.getAccessToken('microsoft');
      if (!accessToken) {
        throw new Error('No Microsoft access token available');
      }

      const endpoint = calendarId 
        ? `https://graph.microsoft.com/v1.0/me/calendars/${calendarId}/events`
        : 'https://graph.microsoft.com/v1.0/me/events';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating Microsoft event:', error);
      throw error;
    }
  },

  /**
   * Get Microsoft contacts
   */
  getContacts: async (): Promise<any[]> => {
    try {
      const accessToken = await AuthService.getAccessToken('microsoft');
      if (!accessToken) {
        throw new Error('No Microsoft access token available');
      }

      const response = await fetch('https://graph.microsoft.com/v1.0/me/contacts', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return data.value || [];
    } catch (error) {
      console.error('Error fetching Microsoft contacts:', error);
      throw error;
    }
  },


};