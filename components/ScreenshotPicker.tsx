import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Alert,
  Platform 
} from 'react-native';
import { Image } from 'expo-image';
import { Camera, Image as ImageIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '@/constants/colors';

interface ScreenshotPickerProps {
  imageUri: string | null;
  onImageSelected: (uri: string) => void;
}

export default function ScreenshotPicker({ imageUri, onImageSelected }: ScreenshotPickerProps) {
  const handleSelectImage = async () => {
    // Show options to user
    if (Platform.OS !== 'web') {
      Alert.alert(
        "Select Screenshot",
        "Choose how you want to add your screenshot",
        [
          {
            text: "Choose from Library",
            onPress: () => pickFromLibrary(),
          },
          {
            text: "Take Screenshot Instructions",
            onPress: () => showScreenshotInstructions(),
          },
          {
            text: "Cancel",
            style: "cancel"
          }
        ]
      );
    } else {
      // On web, just open the file picker
      pickFromLibrary();
    }
  };

  const pickFromLibrary = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false, // Don't allow cropping to get full screenshot
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        onImageSelected(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
    }
  };

  const showScreenshotInstructions = () => {
    // Show platform-specific screenshot instructions
    const instructions = Platform.OS === 'ios'
      ? "To take a screenshot on your iPhone:\n\n1. Press the Side button and Volume Up button at the same time\n2. Go to your Photos app and select the screenshot\n3. Come back to this app and select the screenshot from your library"
      : "To take a screenshot on your Android device:\n\n1. Press the Power and Volume Down buttons at the same time\n2. Find the screenshot in your Gallery or Photos app\n3. Come back to this app and select the screenshot from your library";
    
    Alert.alert(
      "How to Take a Screenshot",
      instructions,
      [
        {
          text: "OK",
          onPress: () => pickFromLibrary()
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      {imageUri ? (
        <View style={styles.imagePreviewContainer}>
          <Image
            source={{ uri: imageUri }}
            style={styles.imagePreview}
            contentFit="cover"
          />
          <TouchableOpacity 
            style={styles.changeImageButton}
            onPress={handleSelectImage}
          >
            <Text style={styles.changeImageText}>Change Screenshot</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity 
          style={styles.imagePickerButton}
          onPress={handleSelectImage}
        >
          <View style={styles.iconContainer}>
            <Camera size={32} color={colors.primary} />
            <ImageIcon size={32} color={colors.primary} />
          </View>
          <Text style={styles.imagePickerText}>Select Full Screenshot</Text>
          <Text style={styles.imagePickerSubtext}>
            Choose a screenshot of your entire conversation
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  imagePickerButton: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 180,
    gap: 12,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    borderStyle: 'dashed',
  },
  iconContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  imagePickerText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
  },
  imagePickerSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  imagePreviewContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    minHeight: 200,
  },
  imagePreview: {
    width: '100%',
    height: 300,
  },
  changeImageButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 12,
    alignItems: 'center',
  },
  changeImageText: {
    color: 'white',
    fontWeight: '500',
  },
});