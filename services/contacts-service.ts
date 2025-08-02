import { Platform } from 'react-native';
import { Contact } from '@/types';
import { AuthService } from './auth-service';
import useAuthStore from '@/store/auth-store';

/**
 * Service for interacting with contacts APIs
 */
export const ContactsService = {
  /**
   * Get contacts from a provider
   */
  getContacts: async (provider: 'google' | 'microsoft' | 'icloud'): Promise<Contact[]> => {
    try {
      switch (provider) {
        case 'google':
          return await ContactsService.getGoogleContacts();
        case 'microsoft':
          return await ContactsService.getMicrosoftContacts();
        case 'icloud':
          // For iCloud, we don't have API access to contacts
          // Return empty array for now
          return [];
        default:
          throw new Error(`Unsupported provider: ${provider}`);
      }
    } catch (error) {
      console.error('Error getting contacts:', error);
      return [];
    }
  },

  /**
   * Get contacts from Google
   */
  getGoogleContacts: async (): Promise<Contact[]> => {
    try {
      const accessToken = await AuthService.getAccessToken('google');
      
      if (!accessToken) {
        throw new Error('No valid Google access token');
      }

      // Send request to Google People API
      const response = await fetch(
        'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,photos&pageSize=100',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Google People API error: ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      
      // Transform Google contacts to our Contact format
      const contacts: Contact[] = (data.connections || []).map((connection: any) => {
        const name = connection.names && connection.names.length > 0 
          ? connection.names[0].displayName 
          : 'Unknown';
          
        const email = connection.emailAddresses && connection.emailAddresses.length > 0 
          ? connection.emailAddresses[0].value 
          : '';
          
        const photoUrl = connection.photos && connection.photos.length > 0 
          ? connection.photos[0].url 
          : undefined;
          
        return {
          id: connection.resourceName || `google-${Math.random().toString(36).substring(2, 11)}`,
          name,
          email,
          photoUrl,
        };
      }).filter((contact: Contact) => contact.email); // Only include contacts with email addresses

      return contacts;
    } catch (error) {
      console.error('Error getting Google contacts:', error);
      throw error;
    }
  },

  /**
   * Get contacts from Microsoft
   */
  getMicrosoftContacts: async (): Promise<Contact[]> => {
    try {
      const accessToken = await AuthService.getAccessToken('microsoft');
      
      if (!accessToken) {
        throw new Error('No valid Microsoft access token');
      }

      // Send request to Microsoft Graph API
      const response = await fetch(
        'https://graph.microsoft.com/v1.0/me/contacts?$select=id,displayName,emailAddresses',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Microsoft Graph API error: ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      
      // Transform Microsoft contacts to our Contact format
      const contacts: Contact[] = (data.value || []).map((contact: any) => {
        const email = contact.emailAddresses && contact.emailAddresses.length > 0 
          ? contact.emailAddresses[0].address 
          : '';
          
        return {
          id: contact.id || `microsoft-${Math.random().toString(36).substring(2, 11)}`,
          name: contact.displayName || 'Unknown',
          email,
          photoUrl: undefined, // Microsoft Graph requires additional call to get photo
        };
      }).filter((contact: Contact) => contact.email); // Only include contacts with email addresses

      return contacts;
    } catch (error) {
      console.error('Error getting Microsoft contacts:', error);
      throw error;
    }
  },

  /**
   * Search for contacts by name across all connected accounts
   */
  searchContactsByName: async (query: string): Promise<Contact[]> => {
    if (!query) return [];
    
    try {
      // Get all connected accounts
      const { connectedAccounts } = useAuthStore.getState();
      
      if (connectedAccounts.length === 0) {
        console.log("No connected accounts for contact search");
        return [];
      }
      
      // Search across all connected accounts
      let allContacts: Contact[] = [];
      
      for (const account of connectedAccounts) {
        try {
          const contacts = await ContactsService.getContacts(account.user.provider);
          allContacts = [...allContacts, ...contacts];
        } catch (error) {
          console.error(`Error getting contacts from ${account.user.provider}:`, error);
        }
      }
      
      // Filter contacts by name
      const lowerQuery = query.toLowerCase();
      return allContacts.filter(contact => 
        contact.name.toLowerCase().includes(lowerQuery)
      );
    } catch (error) {
      console.error('Error searching contacts:', error);
      return [];
    }
  },

  /**
   * Match names mentioned in text with contacts from connected accounts
   */
  matchContactsFromText: async (names: string[]): Promise<Contact[]> => {
    if (!names || names.length === 0) return [];
    
    try {
      console.log("Attempting to match names:", names);
      
      // Get all connected accounts
      const { connectedAccounts } = useAuthStore.getState();
      
      if (connectedAccounts.length === 0) {
        console.log("No connected accounts for contact matching");
        return [];
      }
      
      // Get contacts from all connected accounts
      let allContacts: Contact[] = [];
      
      for (const account of connectedAccounts) {
        try {
          const contacts = await ContactsService.getContacts(account.user.provider);
          allContacts = [...allContacts, ...contacts];
        } catch (error) {
          console.error(`Error getting contacts from ${account.user.provider}:`, error);
        }
      }
      
      if (allContacts.length === 0) {
        console.log("No contacts found in connected accounts");
        return [];
      }
      
      // Match names with contacts
      const matchedContacts: Contact[] = [];
      
      for (const name of names) {
        // Try to find an exact match first
        let matchedContact = allContacts.find(contact => 
          contact.name.toLowerCase() === name.toLowerCase()
        );
        
        // If no exact match, try partial match
        if (!matchedContact) {
          matchedContact = allContacts.find(contact => {
            const contactName = contact.name.toLowerCase();
            const searchName = name.toLowerCase();
            
            // Check if contact name contains the search name
            if (contactName.includes(searchName)) return true;
            
            // Check if search name contains the contact name
            if (searchName.includes(contactName)) return true;
            
            // Check if any part of the contact name matches any part of the search name
            const contactParts = contactName.split(' ');
            const searchParts = searchName.split(' ');
            
            for (const contactPart of contactParts) {
              if (contactPart.length < 3) continue; // Skip short parts
              for (const searchPart of searchParts) {
                if (searchPart.length < 3) continue; // Skip short parts
                if (contactPart === searchPart) return true;
              }
            }
            
            return false;
          });
        }
        
        if (matchedContact && !matchedContacts.some(c => c.id === matchedContact!.id)) {
          matchedContacts.push(matchedContact);
        }
      }
      
      console.log("Matched contacts:", matchedContacts);
      return matchedContacts;
    } catch (error) {
      console.error('Error matching contacts from text:', error);
      return [];
    }
  }
};