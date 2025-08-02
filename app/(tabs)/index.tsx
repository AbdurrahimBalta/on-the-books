import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { AlignLeft, Camera, ArrowRight } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import Button from '@/components/Button';
import ScreenshotPicker from '@/components/ScreenshotPicker';
import useEventStore from '@/store/event-store';

// Pine.ai Style Mascot Logo Component
const PineMascotLogo = () => (
  <View style={styles.mascotContainer}>
    <View style={styles.mascotCircle}>
      <Text style={styles.mascotText}>On</Text>
    </View>
    <Text style={styles.brandText}>the Books</Text>
  </View>
);

export default function HomeScreen() {
  const { 
    setInputText, 
    setInputImage, 
    processInput, 
    inputText, 
    inputImage, 
    isProcessing,
    error,
    setError
  } = useEventStore();
  const [inputMethod, setInputMethod] = useState<'text' | 'image' | null>(null);

  const handleTextInput = (text: string) => {
    setInputText(text);
  };

  const handleImagePick = (uri: string) => {
    setInputImage(uri);
    setInputMethod('image');
  };

  const handleProcess = async () => {
    try {
        await processInput();
        router.push('/event/preview');
    } catch (err) {
      // Error is already handled in the store
      console.error('Failed to process input:', err);
    }
  };

  const renderTextInput = () => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>Paste your message</Text>
      <TextInput
        style={styles.textInput}
        value={inputText}
        onChangeText={handleTextInput}
        placeholder="Paste a message like 'Let's meet next Thursday at 7 at Jones'"
        placeholderTextColor={colors.placeholder}
        multiline
        numberOfLines={6}
        textAlignVertical="top"
      />
      
      {/* Test Examples */}
      <View style={styles.examplesContainer}>
        <Text style={styles.examplesLabel}>Quick test examples:</Text>
        <View style={styles.examplesGrid}>
          <TouchableOpacity 
            style={styles.exampleButton}
            onPress={() => handleTextInput("Coffee tomorrow at 2pm at Starbucks with Sarah")}
          >
            <Text style={styles.exampleEmoji}>☕</Text>
            <Text style={styles.exampleText}>Coffee Meeting</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.exampleButton}
            onPress={() => handleTextInput("Dinner Friday 7pm at Italian Restaurant with Mike and Anna")}
          >
            <Text style={styles.exampleEmoji}>🍽️</Text>
            <Text style={styles.exampleText}>Dinner Plans</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.exampleButton}
            onPress={() => handleTextInput("Team meeting Monday 10am in conference room about project review")}
          >
            <Text style={styles.exampleEmoji}>💼</Text>
            <Text style={styles.exampleText}>Work Meeting</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.exampleButton}
            onPress={() => handleTextInput("Birthday party Saturday 6pm at John's house, bring gifts!")}
          >
            <Text style={styles.exampleEmoji}>🎉</Text>
            <Text style={styles.exampleText}>Social Event</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderImageInput = () => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>Upload a screenshot</Text>
      <ScreenshotPicker 
        imageUri={inputImage}
        onImageSelected={handleImagePick}
      />
    </View>
  );

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <PineMascotLogo />
        <Text style={styles.subtitle}>
          Instantly create calendar events from text or screenshots
        </Text>
      </View>

      <View style={styles.methodSelector}>
        <TouchableOpacity
          style={[
            styles.methodButton,
            inputMethod === 'text' && styles.methodButtonActive,
          ]}
          onPress={() => setInputMethod('text')}
        >
          <AlignLeft 
            size={20} 
            color={inputMethod === 'text' ? colors.text : colors.textSecondary} 
          />
          <Text 
            style={[
              styles.methodButtonText,
              inputMethod === 'text' && styles.methodButtonTextActive,
            ]}
          >
            Text
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.methodButton,
            inputMethod === 'image' && styles.methodButtonActive,
          ]}
          onPress={() => setInputMethod('image')}
        >
          <Camera 
            size={20} 
            color={inputMethod === 'image' ? colors.text : colors.textSecondary} 
          />
          <Text 
            style={[
              styles.methodButtonText,
              inputMethod === 'image' && styles.methodButtonTextActive,
            ]}
          >
            Screenshot
          </Text>
        </TouchableOpacity>
      </View>

      {inputMethod === 'text' && renderTextInput()}
      {inputMethod === 'image' && renderImageInput()}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {(inputText || inputImage) && (
        <Button
          title="Create Event"
          onPress={handleProcess}
          loading={isProcessing}
          icon={!isProcessing && <ArrowRight size={18} color={colors.background} />}
          style={styles.processButton}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  // Pine.ai Style Mascot Logo
  mascotContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  mascotCircle: {
    width: 52,
    height: 52,
    backgroundColor: colors.mascotGreen,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: colors.mascotGreen,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  mascotText: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.background,
    letterSpacing: -0.5,
  },
  brandText: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
    marginHorizontal: 20,
    fontWeight: '400',
  },
  methodSelector: {
    flexDirection: 'row',
    marginBottom: 40,
    gap: 8,
  },
  methodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: colors.background,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  methodButtonActive: {
    borderColor: colors.text,
    backgroundColor: colors.background,
  },
  methodButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  methodButtonTextActive: {
    color: colors.text,
    fontWeight: '600',
  },
  inputContainer: {
    marginBottom: 32,
  },
  inputLabel: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    color: colors.text,
    letterSpacing: -0.4,
  },
  textInput: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
    minHeight: 140,
    textAlignVertical: 'top',
    fontWeight: '400',
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  errorContainer: {
    backgroundColor: colors.errorLight,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    fontWeight: '500',
  },
  processButton: {
    marginTop: -3,
  },
  examplesContainer: {
    marginTop: 24,
  },
  examplesLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  examplesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  exampleButton: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    shadowColor: colors.mascotGreen,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  exampleEmoji: {
    fontSize: 16,
  },
  exampleText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '600',
  },
});