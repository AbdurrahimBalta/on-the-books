import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Search, X } from 'lucide-react-native';
import { Contact } from '@/types';
import { colors } from '@/constants/colors';
import ContactItem from './ContactItem';
import useEventStore from '@/store/event-store';

interface ContactSelectorProps {
  selectedContacts: Contact[];
  onSelectContact: (contact: Contact) => void;
  onRemoveContact: (contactId: string) => void;
}

export default function ContactSelector({
  selectedContacts,
  onSelectContact,
  onRemoveContact,
}: ContactSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Contact[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchContacts = useEventStore(state => state.searchContacts);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      setIsSearching(true);
      
      // Debounce search
      const timer = setTimeout(async () => {
        try {
          const results = await searchContacts(searchQuery);
          setSearchResults(results);
        } catch (error) {
          console.error('Error searching contacts:', error);
        } finally {
          setIsSearching(false);
        }
      }, 500);
      
      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, searchContacts]);

  const handleSelectContact = (contact: Contact) => {
    onSelectContact(contact);
    setSearchQuery('');
    setSearchResults([]);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Attendees</Text>
      
      {selectedContacts.length > 0 && (
        <View style={styles.selectedContainer}>
          <FlatList
            data={selectedContacts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ContactItem
                contact={item}
                onRemove={onRemoveContact}
                compact
              />
            )}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.selectedList}
          />
        </View>
      )}
      
      <View style={styles.searchContainer}>
        <Search size={18} color={colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search contacts..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={colors.placeholder}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
            <X size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      
      {isSearching ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        searchResults.length > 0 && (
          <View style={styles.resultsContainer}>
            <FlatList
              data={searchResults}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ContactItem
                  contact={item}
                  onPress={handleSelectContact}
                  selected={selectedContacts.some(c => c.id === item.id)}
                />
              )}
              style={styles.resultsList}
              keyboardShouldPersistTaps="handled"
            />
          </View>
        )
      )}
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
    marginBottom: 8,
    color: colors.text,
  },
  selectedContainer: {
    marginBottom: 12,
  },
  selectedList: {
    paddingVertical: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: colors.text,
  },
  clearButton: {
    padding: 4,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  resultsContainer: {
    marginTop: 8,
    maxHeight: 300,
    borderRadius: 8,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resultsList: {
    padding: 8,
  },
});