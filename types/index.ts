export interface User {
  id: string;
  name: string;
  email: string;
  photoUrl?: string | null;
  provider: 'google' | 'icloud' | 'microsoft';
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
}

export interface EventDetails {
  title: string;
  startDate: Date | null;
  endDate: Date | null;
  location: string;
  description: string;
  attendees: Contact[];
  calendarId?: string; // Which calendar to add the event to
}

export interface ConnectedAccount {
  user: User;
  isDefault: boolean;
  lastUsed: Date;
}

export interface AuthState {
  connectedAccounts: ConnectedAccount[];
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface EventState {
  eventDetails: EventDetails;
  inputText: string;
  inputImage: string | null;
  isProcessing: boolean;
  isPreviewReady: boolean;
  error: string | null;
}