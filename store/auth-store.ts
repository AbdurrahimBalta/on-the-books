import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthState, User, ConnectedAccount } from '@/types';
import { AuthService } from '@/services/auth-service';

const useAuthStore = create<AuthState & {
  signIn: (provider: 'google' | 'icloud' | 'microsoft') => Promise<void>;
  signOut: (userId?: string) => Promise<void>;
  setLoading: (isLoading: boolean) => void;
  refreshSession: () => Promise<boolean>;
  getDefaultAccount: () => ConnectedAccount | null;
  setDefaultAccount: (userId: string) => void;
  getAccountByProvider: (provider: 'google' | 'icloud' | 'microsoft') => ConnectedAccount | null;
  getAllAccounts: () => ConnectedAccount[];
}>()(
  persist(
    (set, get) => ({
      connectedAccounts: [],
      isAuthenticated: false,
      isLoading: false,
      
      signIn: async (provider) => {
        console.log('🔄 SignIn started for provider:', provider);
        set({ isLoading: true });
        
        try {
          let user: User;
          
          switch (provider) {
            case 'google':
              user = await AuthService.signInWithGoogle();
              break;
            case 'icloud':
              user = await AuthService.signInWithApple();
              break;
            case 'microsoft':
              user = await AuthService.signInWithMicrosoft();
              break;
            default:
              throw new Error(`Unsupported provider: ${provider}`);
          }
          
          // Check if this account is already connected
          const { connectedAccounts } = get();
          const existingAccountIndex = connectedAccounts.findIndex(
            account => account.user.id === user.id && account.user.provider === user.provider
          );
          
          let updatedAccounts: ConnectedAccount[];
          
          if (existingAccountIndex >= 0) {
            // Update existing account
            updatedAccounts = [...connectedAccounts];
            updatedAccounts[existingAccountIndex] = {
              ...updatedAccounts[existingAccountIndex],
              user,
              lastUsed: new Date()
            };
          } else {
            // Add new account
            const newAccount: ConnectedAccount = {
              user,
              isDefault: connectedAccounts.length === 0, // Make default if it's the first account
              lastUsed: new Date()
            };
            
            updatedAccounts = [...connectedAccounts, newAccount];
          }
          
          set({ 
            connectedAccounts: updatedAccounts,
            isAuthenticated: true,
            isLoading: false,
          });
          console.log('✅ SignIn completed successfully');
        } catch (error) {
          // Handle cancellation gracefully without error logging
          if (error instanceof Error && error.message === 'CANCELLED') {
            console.log(`👤 User cancelled ${provider} login`);
            set({ isLoading: false });
            throw error; // Still throw so the caller can handle it
          }
          
          console.error(`❌ Error signing in with ${provider}:`, error);
          set({ isLoading: false });
          throw error;
        }
      },
      
      signOut: async (userId) => {
        set({ isLoading: true });
        
        try {
          const { connectedAccounts } = get();
          
          if (userId) {
            // Sign out specific account
            const accountToRemove = connectedAccounts.find(account => account.user.id === userId);
            
            if (!accountToRemove) {
              throw new Error("Account not found");
            }
            
            await AuthService.signOutProvider(accountToRemove.user.provider);
            
            // Remove the account from the list
            const updatedAccounts = connectedAccounts.filter(account => account.user.id !== userId);
            
            // If we removed the default account, set a new default if any accounts remain
            let needNewDefault = accountToRemove.isDefault && updatedAccounts.length > 0;
            
            if (needNewDefault) {
              updatedAccounts[0].isDefault = true;
            }
            
            set({ 
              connectedAccounts: updatedAccounts,
              isAuthenticated: updatedAccounts.length > 0,
              isLoading: false,
            });
          } else {
            // Sign out all accounts
            for (const account of connectedAccounts) {
              await AuthService.signOutProvider(account.user.provider);
            }
            
            set({ 
              connectedAccounts: [],
              isAuthenticated: false,
              isLoading: false,
            });
          }
        } catch (error) {
          console.error('Error signing out:', error);
          set({ isLoading: false });
          throw error;
        }
      },
      
      setLoading: (isLoading) => {
        set({ isLoading });
      },
      
      refreshSession: async () => {
        const { connectedAccounts } = get();
        
        if (connectedAccounts.length === 0) {
          return false;
        }
        
        try {
          let anyValid = false;
          const updatedAccounts = [...connectedAccounts];
          
          for (let i = 0; i < updatedAccounts.length; i++) {
            const account = updatedAccounts[i];
            let isValid = false;
            
            // Check if we have valid tokens for this provider
            if (account.user.provider === 'google') {
              const token = await AuthService.getAccessToken('google');
              isValid = !!token;
            } else if (account.user.provider === 'microsoft') {
              const token = await AuthService.getAccessToken('microsoft');
              isValid = !!token;
            } else if (account.user.provider === 'icloud') {
              // For Apple, we just check if we have the credential stored
              const credential = await AsyncStorage.getItem('apple_credential');
              isValid = !!credential;
            }
            
            if (isValid) {
              anyValid = true;
            } else {
              // Remove invalid accounts
              updatedAccounts.splice(i, 1);
              i--; // Adjust index after removal
            }
          }
          
          // If we removed the default account, set a new default if any accounts remain
          if (updatedAccounts.length > 0 && !updatedAccounts.some(account => account.isDefault)) {
            updatedAccounts[0].isDefault = true;
          }
          
          set({
            connectedAccounts: updatedAccounts,
            isAuthenticated: anyValid,
          });
          
          return anyValid;
        } catch (error) {
          console.error('Error refreshing session:', error);
          return false;
        }
      },
      
      getDefaultAccount: () => {
        const { connectedAccounts } = get();
        return connectedAccounts.find(account => account.isDefault) || null;
      },
      
      setDefaultAccount: (userId) => {
        const { connectedAccounts } = get();
        const updatedAccounts = connectedAccounts.map(account => ({
          ...account,
          isDefault: account.user.id === userId
        }));
        
        set({ connectedAccounts: updatedAccounts });
      },
      
      getAccountByProvider: (provider) => {
        const { connectedAccounts } = get();
        return connectedAccounts.find(account => account.user.provider === provider) || null;
      },
      
      getAllAccounts: () => {
        return get().connectedAccounts;
      }
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useAuthStore;