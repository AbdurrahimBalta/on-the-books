import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EventDetails } from '@/types';
import { ContactsService } from './contacts-service';
import * as Calendar from 'expo-calendar';

// Type definitions for OpenAI API
type ContentPart = 
  | { type: 'text'; text: string; }
  | { type: 'image'; image: string; }

type Message = 
  | { role: 'system'; content: string; }  
  | { role: 'user'; content: string | Array<ContentPart>; }
  | { role: 'assistant'; content: string; }

interface OpenAIResponse {
  completion: string;
}

/**
 * Service for interacting with OpenAI API
 */
export const AIService = {
  /**
   * Process text input to extract event details
   */
  processTextInput: async (text: string): Promise<EventDetails> => {
    try {
      const messages: Message[] = [
        {
          role: 'system',
          content: `You are an AI assistant that extracts event details from text. 
          Extract the following information: event title, date and time, location, and people mentioned.
          
          IMPORTANT: Be extremely thorough in identifying ALL people mentioned in the text who might be attendees.
          Look for first and last names, and even just first names. Consider the context to determine who is being invited.
          If the message is from someone specific (like "Alex: Let's meet tomorrow"), include that person as an attendee.
          
          Format your response as JSON with the following structure:
          {
            "title": "Event title",
            "startDate": "ISO date string",
            "endDate": "ISO date string or null if not specified",
            "location": "Location name or empty string if not specified",
            "description": "Original text",
            "attendees": ["Name1", "Name2"] (list of people mentioned in the text)
          }
          
          CURRENT DATE AND TIME: ${new Date().toISOString()}
          
          For dates, interpret relative terms like "tomorrow", "next Friday", etc. based on the CURRENT DATE above.
          Make sure to use the correct year (2024 or later), not old years like 2023.
          If the time is ambiguous (e.g., "6"), assume it's PM unless specified.
          If no specific title is mentioned, create an appropriate one based on the context.
          
          IMPORTANT: Your response must be valid JSON that can be parsed with JSON.parse().`
        },
        {
          role: 'user',
          content: text
        }
      ];

      const result = await AIService.makeOpenAIRequest(messages);
      console.log("AI Response:", result); // Log the raw response for debugging
      
      try {
        // Try to extract JSON if the response contains other text
        const jsonMatch = result.match(/\{[\s\S]*\}/);
        const jsonString = jsonMatch ? jsonMatch[0] : result;
        
        const parsedResult = JSON.parse(jsonString);
        
        // Convert ISO date strings to Date objects
        if (parsedResult.startDate) {
          parsedResult.startDate = new Date(parsedResult.startDate);
        } else {
          // Default to current date if no start date provided
          parsedResult.startDate = new Date();
        }
        
        if (parsedResult.endDate) {
          parsedResult.endDate = new Date(parsedResult.endDate);
        } else if (parsedResult.startDate) {
          // Default end date to 1 hour after start date
          const endDate = new Date(parsedResult.startDate);
          endDate.setHours(endDate.getHours() + 1);
          parsedResult.endDate = endDate;
        }
        
        // Ensure description contains the original text
        parsedResult.description = parsedResult.description || text;
        
        // Ensure title is set
        parsedResult.title = parsedResult.title || "Untitled Event";
        
        // Ensure location is initialized
        parsedResult.location = parsedResult.location || "";
        
        // Ensure attendees is an array of strings
        parsedResult.attendees = Array.isArray(parsedResult.attendees) ? parsedResult.attendees : [];
        
        console.log("Extracted attendees:", parsedResult.attendees);
        
        // Match attendee names with contacts from connected accounts
        if (parsedResult.attendees.length > 0) {
          const matchedContacts = await ContactsService.matchContactsFromText(parsedResult.attendees);
          console.log("Matched contacts:", matchedContacts);
          parsedResult.attendees = matchedContacts;
        }
        
        return parsedResult;
      } catch (parseError) {
        console.error('Error parsing AI response:', parseError, 'Raw response:', result);
        
        // Fallback: Create a basic event with the original text
        const fallbackEvent: EventDetails = {
          title: "Event from Text",
          startDate: new Date(),
          endDate: new Date(new Date().getTime() + 60 * 60 * 1000), // 1 hour later
          location: "",
          description: text,
          attendees: [],
        };
        
        return fallbackEvent;
      }
    } catch (error) {
      console.error('Error processing text input:', error);
      throw new Error('Failed to process text input. Please try again.');
    }
  },

  /**
   * Process image input to extract event details
   * Note: This requires the image to be converted to base64
   */
  processImageInput: async (imageBase64: string): Promise<EventDetails> => {
    try {
      const messages: Message[] = [
        {
          role: 'system',
          content: `You are an AI assistant that extracts event details from images containing text. 
          Extract the following information: event title, date and time, location, and people mentioned.
          
          IMPORTANT: Be extremely thorough in identifying ALL people mentioned who might be attendees.
          Look for first and last names, and even just first names. Consider the context to determine who is being invited.
          If the screenshot shows a conversation, identify who the conversation is with and include them as an attendee.
          Look at the top of the screenshot for contact names or conversation participants.
          
          Format your response as JSON with the following structure:
          {
            "title": "Event title",
            "startDate": "ISO date string",
            "endDate": "ISO date string or null if not specified",
            "location": "Location name or empty string if not specified",
            "description": "Text extracted from image",
            "attendees": ["Name1", "Name2"] (list of people mentioned in the text)
          }
          
          CURRENT DATE AND TIME: ${new Date().toISOString()}
          
          For dates, interpret relative terms like "tomorrow", "next Friday", etc. based on the CURRENT DATE above.
          Make sure to use the correct year (2024 or later), not old years like 2023.
          If the time is ambiguous (e.g., "6"), assume it's PM unless specified.
          If no specific title is mentioned, create an appropriate one based on the context.
          
          IMPORTANT: Your response must be valid JSON that can be parsed with JSON.parse().`
        },
        {
          role: 'user',
          content: [
            {
              type: 'image',
              image: imageBase64
            }
          ]
        }
      ];

      const result = await AIService.makeOpenAIRequest(messages);
      console.log("AI Image Response:", result.substring(0, 100) + "..."); // Log part of the raw response for debugging
      
      try {
        // Try to extract JSON if the response contains other text
        const jsonMatch = result.match(/\{[\s\S]*\}/);
        const jsonString = jsonMatch ? jsonMatch[0] : result;
        
        const parsedResult = JSON.parse(jsonString);
        
        // Convert ISO date strings to Date objects
        if (parsedResult.startDate) {
          parsedResult.startDate = new Date(parsedResult.startDate);
        } else {
          // Default to current date if no start date provided
          parsedResult.startDate = new Date();
        }
        
        if (parsedResult.endDate) {
          parsedResult.endDate = new Date(parsedResult.endDate);
        } else if (parsedResult.startDate) {
          // Default end date to 1 hour after start date
          const endDate = new Date(parsedResult.startDate);
          endDate.setHours(endDate.getHours() + 1);
          parsedResult.endDate = endDate;
        }
        
        // Ensure description is set
        parsedResult.description = parsedResult.description || "Event extracted from image";
        
        // Ensure title is set
        parsedResult.title = parsedResult.title || "Untitled Event";
        
        // Ensure location is initialized
        parsedResult.location = parsedResult.location || "";
        
        // Ensure attendees is an array of strings
        parsedResult.attendees = Array.isArray(parsedResult.attendees) ? parsedResult.attendees : [];
        
        console.log("Extracted attendees from image:", parsedResult.attendees);
        
        // Match attendee names with contacts
        if (parsedResult.attendees.length > 0) {
          const matchedContacts = await ContactsService.matchContactsFromText(parsedResult.attendees);
          console.log("Matched contacts from image:", matchedContacts);
          parsedResult.attendees = matchedContacts;
        }
        
        return parsedResult;
      } catch (parseError) {
        console.error('Error parsing AI image response:', parseError, 'Raw response preview:', result.substring(0, 100));
        
        // Fallback: Create a basic event from the image
        const fallbackEvent: EventDetails = {
          title: "Event from Image",
          startDate: new Date(),
          endDate: new Date(new Date().getTime() + 60 * 60 * 1000), // 1 hour later
          location: "",
          description: "Event details extracted from image",
          attendees: [],
        };
        
        return fallbackEvent;
      }
    } catch (error) {
      console.error('Error processing image input:', error);
      throw new Error('Failed to process image. Please try again.');
    }
  },

  /**
   * Make a request to the OpenAI API
   */
  makeOpenAIRequest: async (messages: Message[]): Promise<string> => {
    try {
      // Use the toolkit API endpoint for LLM requests
      // This endpoint already has your API key configured
      const response = await fetch('https://toolkit.rork.com/text/llm/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API response not OK:', response.status, errorText);
        throw new Error(`API request failed: ${errorText}`);
      }

      const data: OpenAIResponse = await response.json();
      return data.completion;
    } catch (error) {
      console.error('Error making OpenAI request:', error);
      if (error instanceof Error) {
        throw new Error(`Failed to communicate with AI service: ${error.message}`);
      } else {
        throw new Error('Failed to communicate with AI service');
      }
    }
  },

  // These methods are kept for backward compatibility but no longer used
  hasApiKey: async (): Promise<boolean> => {
    return true; // Always return true since we're using the developer's API key
  },
  
  storeApiKey: async (_apiKey: string): Promise<void> => {
    // No-op since we're not storing user API keys anymore
  },
  
  getApiKey: async (): Promise<string | null> => {
    return "developer-key"; // Placeholder, not actually used
  },
  
  clearApiKey: async (): Promise<void> => {
    // No-op since we're not storing user API keys anymore
  },

  // Permission checking and requesting with better error messages
  requestCalendarPermission: async (): Promise<boolean> => {
    try {
      // First check current permission status
      const { status: currentStatus } = await Calendar.getCalendarPermissionsAsync();
      
      if (currentStatus === 'granted') {
        return true;
      }
      
      if (currentStatus === 'denied') {
        throw new Error('Calendar access was previously denied. Please go to Settings → Privacy & Security → Calendars and enable access for this app.');
      }
      
      // Request permission
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      
      if (status === 'granted') {
        return true;
      } else {
        throw new Error('Calendar permission is required to create events. Please allow access to continue.');
      }
    } catch (error) {
      console.error('Permission error:', error);
      throw error;
    }
  }
};