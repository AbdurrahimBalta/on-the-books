# Project Scope: On The Books

## 📋 Project Overview

**"On The Books"** is an AI-powered calendar event creation app that allows users to quickly create calendar events using text messages or screenshots, with full OAuth 2.0 integration for Microsoft Outlook, Google Calendar, and native iOS Calendar support.

### 🎯 Core Mission
Automate the calendar event creation process using natural language processing and AI technologies, while providing seamless integration with major calendar providers to optimize user experience.

---

## 🏗️ Technology Stack

### **Frontend**
- **Framework**: React Native + Expo (v53)
- **Router**: Expo Router (file-based routing)
- **UI Library**: Custom components with Lucide React Native icons
- **State Management**: Zustand
- **API Client**: tRPC React Query
- **Image Handling**: Expo Image + Image Picker
- **Authentication**: Expo AuthSession (OAuth 2.0)
- **Storage**: AsyncStorage for local data persistence

### **Backend**
- **Framework**: Hono (Express.js alternative)
- **API**: tRPC (Type-safe API)
- **Runtime**: Node.js / Edge Runtime support
- **Middleware**: CORS, basic request handling

### **AI & Integrations**
- **AI Service**: OpenAI API (text and image processing)
- **Calendar Integration**: 
  - iOS Native Calendar API (via Expo Calendar) - Fully Functional
  - Microsoft Graph API (Outlook) - Fully Functional 
  - Google Calendar API (OAuth 2.0) - Fully Functional
- **Contacts**: Mock data with real API preparation
- **Authentication**: OAuth 2.0 for Microsoft and Google

---

## 🚀 Core Features

### **1. AI-Powered Event Creation**
- **Text Processing**: Extract event details from natural language messages
- **Screenshot Processing**: OCR text extraction and analysis from images
- **Smart Parsing**: Automatic detection of date, time, location, and attendees
- **Contact Matching**: Automatically match names mentioned in text with contacts list

### **2. Multi-Provider Calendar Integration**
- **iCloud Calendar**: Direct integration with iOS Calendar API
- **Microsoft Outlook**: OAuth 2.0 integration with Microsoft Graph API
- **Google Calendar**: OAuth 2.0 integration (ready for implementation)
- **Calendar Provider Selector**: User-friendly provider selection with visual icons
- **Unified Event Creation**: Consistent event creation across all providers

### **3. OAuth Authentication System**
- **Microsoft OAuth**: Full Microsoft Graph API integration
- **Google OAuth**: Prepared for implementation
- **Token Management**: Automatic token refresh and secure storage
- **Connected Accounts**: Manage multiple calendar provider connections
- **Development/Production URI Support**: Seamless transition between environments

### **4. Events Management**
- **Events Tab**: Dedicated tab for viewing all created events
- **Event History**: Local storage of all created events with provider information
- **Event Cards**: Rich event display with date, time, location, attendees
- **Edit/Delete**: Full event management capabilities
- **Provider Badges**: Visual indicators showing which calendar provider was used
- **Pull to Refresh**: Real-time event list updates

### **5. Enhanced User Experience**
- **Tab Navigation**: Home, Events, Settings
- **Calendar Provider Selection**: Bottom sheet modal with provider options
- **Event Preview**: Preview created events before saving
- **Connected Provider Display**: Show selected provider with option to add more
- **Success Feedback**: Clear success/error notifications with detailed logging
- **Test Examples**: Quick-tap buttons for testing different scenarios

### **6. Privacy-First Design**
- **OAuth Security**: Industry-standard OAuth 2.0 implementation
- **Minimal Permissions**: Only necessary calendar and contact permissions
- **Local Event Storage**: Events stored locally for history viewing
- **Transparent**: Clear privacy descriptions for users

---

## 📱 Application Flow

### **1. Enhanced Event Creation Process**
```
User Input (Text/Screenshot) 
    ↓
AI Processing (OpenAI API)
    ↓
Event Details Extraction
    ↓
Contact Matching
    ↓
Event Preview Display
    ↓
Calendar Provider Selection
    ↓
OAuth Authentication (if needed)
    ↓
Manual Editing (Optional)
    ↓
Save to Selected Calendar Provider
    ↓
Store Event in Local History
    ↓
Show in Events Tab
```

### **2. Multi-Provider User Journey**
```
App Launch
    ↓
Enter Text or Take Screenshot
    ↓
AI Processes Content
    ↓
Review Event Details
    ↓
Select Calendar Provider (iCloud/Outlook/Google)
    ↓
OAuth Authentication (Microsoft/Google)
    ↓
Grant Calendar Permission (iOS)
    ↓
Event Created Successfully
    ↓
View in Events Tab
```

---

## 🗂️ Project Structure

### **Frontend Components** (`/app`)
- **Navigation**: Tab-based navigation (Home, Events, Settings)
- **Home**: Text/screenshot input and AI processing
- **Events**: Event history viewing and management
- **Settings**: Connected accounts and app settings
- **Event**: Event editing and preview

### **State Management** (`/store`)
- **Event Store**: Event creation and management state
- **Auth Store**: OAuth authentication and connected accounts
- **Calendar Store**: Calendar provider selection and settings

### **Services** (`/services`)
- **AI Service**: OpenAI API integration
- **Auth Service**: OAuth 2.0 authentication with Microsoft and Google
- **Calendar Service**: Multi-provider calendar integration
- **Contacts Service**: Mock contacts management

### **Components** (`/components`)
- **CalendarProviderSelector**: Provider selection with OAuth integration
- **EventPreview**: Rich event preview with provider selection
- **Button, InputField**: Reusable UI components
- **SuccessModal**: Event creation success feedback

### **Backend** (`/backend`)
- **Hono Server**: Lightweight web framework
- **tRPC Router**: Type-safe API endpoints
- **Context**: Request context management

### **Utility & Types** (`/types`, `/utils`, `/constants`)
- **Type Definitions**: TypeScript interfaces
- **Image Utils**: Image processing utilities
- **Color Constants**: App-wide color scheme

---

## 🔧 Development Environment

### **Requirements**
- Node.js 22.9.0+
- npm/yarn
- Expo CLI
- iOS Simulator (for calendar integration testing)
- Microsoft Azure AD App Registration
- Google Cloud Console Project (for Google OAuth)

### **Environment Variables**
```bash
EXPO_PUBLIC_RORK_API_BASE_URL=http://localhost:8081
OPENAI_API_KEY=your_openai_key
EXPO_PUBLIC_MICROSOFT_CLIENT_ID=your_microsoft_client_id
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your_google_client_id
```

### **OAuth Configuration**
#### Microsoft Azure AD
- App Registration: "On The Books Calendar App"
- Client ID: `e51ce8bd-be14-4315-ab57-a68aa9618130`
- Redirect URIs:
  - All Environments: `onthebooks://auth/microsoft` (unified app scheme)
- Permissions: `calendars.readwrite`, `user.read`, `contacts.read`
- Status: ✅ **PRODUCTION READY** - Uses consistent app scheme for all environments
- Improvements: ✅ OAuth cancellation handled gracefully without error alerts

#### Google Cloud Console ✅ **FULLY FUNCTIONAL**
- **Project**: "On The Books Calendar"
- **OAuth 2.0 Client Type**: Web Application (optimized for Expo AuthSession)
- **Client ID**: `32601991862-5rhgq0kue698i6t5l9ttblnjalpop9vui.apps.googleusercontent.com`
- **Bundle ID**: `com.overmind.calenderapp`
- **Redirect URIs**:
  - Development/Production: `https://auth.expo.io/@anonymous/on-the-books-calendar`
  - Alternative: `https://localhost:19006` (web testing)
- **OAuth Consent Screen**:
  - Publishing Status: In Production
  - User Type: External
  - Authorized Domain: `baltayazhanesi.com`
  - Homepage: `https://sites.google.com/baltayazhanesi.com/onthebooks-homepage`
  - Privacy Policy: `https://sites.google.com/baltayazhanesi.com/onthebooks-homepage/privacy`
  - Terms of Service: `https://sites.google.com/baltayazhanesi.com/onthebooks-homepage/terms`
- **APIs Enabled**:
  - Google Calendar API
  - Google People API (Contacts)
  - Google Cloud Identity and Access Management (IAM) API
- **Scopes Configured**:
  - `profile` (User basic profile information)
  - `email` (Email address access)
  - `https://www.googleapis.com/auth/calendar` (Calendar read/write access)
  - `https://www.googleapis.com/auth/calendar.events` (Calendar events management)
  - `https://www.googleapis.com/auth/contacts.readonly` (Contacts read-only access)
- **✅ WORKING**: Google OAuth fully functional with Expo AuthSession
- **Status**: Production ready, using web client ID approach for mobile compatibility

### **Run Commands**
```bash
# Install dependencies
npm install --legacy-peer-deps

# Development server
npx expo start

# iOS simulator
npx expo start --ios

# Android emulator
npx expo start --android

# Clear cache
npx expo start --clear
```

---

## 🎨 User Interface

### **Design System**
- **Color Palette**: Modern blue-based color scheme with consistent theming
- **Typography**: Consistent font weights and sizes
- **Icons**: Lucide React Native with custom SVG provider icons
- **Components**: Enhanced Button, InputField, Modal, Provider Selector
- **Layout**: Three-tab navigation with intuitive flow

### **Enhanced User Experience**
- **Provider Selection**: Visual provider cards with SVG icons
- **Connected Accounts**: Clear display of connected calendar providers with dynamic messaging
- **Event History**: Rich event cards with provider badges
- **OAuth Flow**: Seamless authentication with proper user cancellation handling
- **Loading States**: Comprehensive loading indicators and success animations
- **Error Handling**: Detailed error messages with recovery options
- **Silent Cancel Handling**: User-friendly OAuth cancellation without error alerts

---

## ✅ Key Achievements

### **Multi-Provider Integration**
- ✅ Microsoft Outlook OAuth 2.0 integration (fully functional)
- ✅ Microsoft Graph API calendar and contacts access
- ✅ Google Calendar OAuth 2.0 integration (fully functional)
- ✅ Google Cloud Console project setup and API enablement
- ✅ iOS native calendar integration
- ✅ Unified calendar provider selection system
- ✅ Cross-platform OAuth compatibility (iOS, Android, Web)

### **Enhanced Features**
- ✅ Events tab with complete event history
- ✅ Event management (view, edit, delete)
- ✅ Calendar provider selector with visual icons
- ✅ Connected accounts management with clean UI
- ✅ Local event storage and persistence
- ✅ OAuth token management and refresh
- ✅ Success modal with proper event data display
- ✅ Dynamic settings messages based on connected providers
- ✅ User-friendly OAuth cancellation handling

### **Development & Production Ready**
- ✅ Development and production OAuth URI support
- ✅ Expo Go and TestFlight compatibility
- ✅ Comprehensive error handling and logging
- ✅ Azure AD and Google Cloud OAuth configuration
- ✅ Environment-specific configuration management
- ✅ Google Sites hosting for legal documentation
- ✅ Professional privacy policy and terms of service

### **User Experience**
- ✅ AI text processing with OpenAI API
- ✅ Screenshot OCR and processing
- ✅ Contact name matching with real OAuth provider contacts
- ✅ Event preview and editing with automatic provider selection
- ✅ Test examples for quick testing
- ✅ Pull-to-refresh event lists
- ✅ Provider-specific event badges
- ✅ Clean settings page without explanatory text clutter
- ✅ Success modal displaying correct event data before reset
- ✅ OAuth login cancellation handled gracefully without error popups

### **Legal & Compliance Documentation**
- ✅ Google Sites website: `https://sites.google.com/baltayazhanesi.com/onthebooks-homepage`
- ✅ Privacy Policy: Professional HTML documentation with comprehensive data handling
- ✅ Terms of Service: Complete legal terms with liability and usage guidelines
- ✅ OAuth consent screen: In production status with authorized domains
- ✅ Sensitive scopes justification: Detailed explanation for calendar and contacts access

---

## 🚧 Current Status

### **Completed Features**
- Microsoft Outlook integration (fully functional with stable OAuth)
- iOS Calendar integration (fully functional)
- Events tab with history (fully functional)
- OAuth authentication system (fully functional with cancel handling)
- Calendar provider selection (fully functional)
- Event creation and management (fully functional)
- Google Calendar OAuth 2.0 integration (fully functional and production-ready)
- Contact matching system (production-ready without mock data)
- Settings page UI improvements (clean, dynamic messaging)
- Success modal flow (proper event data display)
- Multi-platform OAuth compatibility (iOS, Android, Web)

### **Ready for Implementation**
- Additional calendar providers (Outlook.com, Apple Business Calendar)
- Advanced event editing features
- Recurring event support
- Calendar sync and conflict detection

### **Platform Support**
- ✅ iOS (primary platform with full feature support)
- ✅ Android (calendar provider support varies)
- ✅ Expo Go (development testing)
- ✅ TestFlight (production testing with Google OAuth compatibility)
- ✅ Web (browser-based testing and development)

---

## 🎯 Future Enhancements

### **Calendar Features**
- Google Calendar full implementation
- Calendar sync status indicators
- Multiple calendar selection per provider
- Event conflict detection
- Recurring event templates

### **User Experience**
- Dark mode support
- Multiple language support
- Advanced AI prompts and templates
- Offline event creation with sync
- Event sharing capabilities

### **Technical Improvements**
- Comprehensive test suite
- Performance monitoring
- Advanced error analytics
- Background sync capabilities
- Push notification support

---

## 📊 Success Metrics

### **Integration Success**
- ✅ Zero-friction OAuth authentication with graceful cancellation
- ✅ High AI accuracy in event parsing
- ✅ Seamless multi-provider calendar integration
- ✅ Reliable event creation across providers
- ✅ Stable Microsoft OAuth regardless of IP changes

### **User Experience**
- ✅ Intuitive provider selection
- ✅ Clear event history management
- ✅ Fast AI response times
- ✅ Stable app performance across development and production

### **Technical Performance**
- ✅ Robust OAuth token management
- ✅ Reliable calendar API integration
- ✅ Consistent cross-platform behavior
- ✅ Comprehensive error handling

---

## 🔒 Security & Privacy

### **OAuth Security**
- Industry-standard OAuth 2.0 implementation
- Secure token storage with automatic refresh
- Minimal scope requests (only necessary permissions)
- Proper redirect URI validation

### **Data Privacy**
- Events stored locally on device
- No sensitive data transmitted to backend
- Clear permission descriptions
- User control over connected accounts

### **API Security**
- Secure Microsoft Graph API integration
- Proper error handling for authentication failures
- Token expiration and refresh management
- Development/production environment isolation

## 🔧 Recent Improvements

### **Settings Page Enhancements**
- ✅ **Clean UI**: Removed explanatory text clutter, keeping only essential connect buttons
- ✅ **Dynamic Messaging**: Context-aware messages based on connected providers
- ✅ **iOS Calendar Integration**: Proper display of iOS Calendar status in settings

### **Event Flow Improvements**
- ✅ **Success Modal Fix**: Success modal now displays correct event data before store reset
- ✅ **Automatic Provider Selection**: Event preview automatically selects best available provider
- ✅ **Store Management**: Proper event store reset timing to prevent data loss

### **Contact System Overhaul**
- ✅ **Production-Ready Contacts**: Removed all mock data, using only real OAuth provider contacts
- ✅ **Real Contact Matching**: Contact matching now works exclusively with Microsoft/Google APIs
- ✅ **Clean Implementation**: Simplified contact service without fallback mock data

### **OAuth User Experience**
- ✅ **Graceful Cancellation**: User can cancel OAuth login without error alerts
- ✅ **Silent Handling**: Cancel actions log appropriately but don't show error popups
- ✅ **Stable Microsoft OAuth**: Consistent app scheme prevents IP-related OAuth failures
- ✅ **Cross-Provider Support**: Unified cancel handling for Microsoft, Google, and Apple OAuth

### **Google OAuth Technical Breakthrough**
- ✅ **Expo AuthSession Optimization**: Successfully resolved Google OAuth for mobile apps using web client ID approach
- ✅ **Universal Compatibility**: Same OAuth configuration works across iOS, Android, and Web platforms
- ✅ **Production-Ready**: No development/production URI switching required with Expo auth proxy
- ✅ **Redirect URI Solution**: Resolved mobile app redirect URI challenges with `https://auth.expo.io/` proxy
- ✅ **Error Resolution**: Fixed common 400/401 OAuth errors through proper client ID and URI configuration

### **Microsoft OAuth Cross-Platform Compatibility**
- ✅ **Redirect URI Challenge Resolved**: Fixed development vs production URI mismatch issues
- ✅ **Hardcoded URI Solution**: Implemented `onthebooks://auth/microsoft` for consistent behavior
- ✅ **Expo Development Override**: Bypassed Expo's automatic scheme handling for reliable OAuth flow
- ✅ **Universal Compatibility**: Same OAuth configuration works seamlessly on iOS Simulator and physical devices
- ✅ **Azure AD Integration**: Perfect alignment with registered redirect URIs in Microsoft Azure AD

### **Settings Page Provider-Specific Loading States**
- ✅ **Independent Loading States**: Separate loading indicators for Microsoft and Google connections
- ✅ **UI/UX Enhancement**: Resolved cross-provider UI interference during OAuth flows
- ✅ **Double-Tap Protection**: Implemented provider-specific loading state management
- ✅ **User Experience**: Each provider button shows individual loading status without affecting others
- ✅ **Graceful Error Handling**: Provider-specific error handling with proper state cleanup

### **Cross-Platform OAuth Stability**
- ✅ **Development Compatibility**: OAuth flows work consistently in Expo Go and development environment
- ✅ **Production Readiness**: Same OAuth configuration scales from development to production builds
- ✅ **Device Agnostic**: Reliable OAuth experience across iOS simulators, physical devices, and different network conditions
- ✅ **Error Resilience**: Robust error handling for network changes, IP variations, and development server restarts

---

This enhanced architecture provides a robust, multi-provider calendar integration system with complete OAuth 2.0 support for Microsoft Outlook and Google Calendar, plus native iOS Calendar integration. The breakthrough in Google OAuth using Expo AuthSession with web client ID approach, combined with the Microsoft OAuth cross-platform compatibility solution, ensures seamless authentication flows across all development and production environments while maintaining user privacy and delivering a superior user experience across iOS, Android, and Web platforms. 