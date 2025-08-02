import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

/**
 * Utility functions for handling images
 */
export const ImageUtils = {
  /**
   * Convert image URI to base64 string
   */
  imageToBase64: async (uri: string): Promise<string> => {
    try {
      if (Platform.OS === 'web') {
        // For web, fetch the image and convert to base64
        const response = await fetch(uri);
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            if (typeof reader.result === 'string') {
              // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
              const base64 = reader.result.split(',')[1];
              resolve(base64);
            } else {
              reject(new Error('Failed to convert image to base64'));
            }
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } else {
        // For native platforms, use FileSystem
        const base64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        return base64;
      }
    } catch (error) {
      console.error('Error converting image to base64:', error);
      throw new Error('Failed to process image');
    }
  }
};