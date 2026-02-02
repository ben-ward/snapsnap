import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Message } from '@/types';

const MESSAGES_KEY = 'snapsnap_messages';
const CONNECTION_URL_KEY = 'snapsnap_gateway_url';
const CONNECTION_TOKEN_KEY = 'snapsnap_gateway_token';
const VOICE_KEY = 'snapsnap_voice';

// Messages (AsyncStorage - not sensitive)
export async function loadMessages(): Promise<Message[]> {
  try {
    const data = await AsyncStorage.getItem(MESSAGES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Failed to load messages:', err);
    return [];
  }
}

export async function saveMessages(messages: Message[]): Promise<void> {
  try {
    // Keep only last 100 messages
    const trimmed = messages.slice(-100);
    await AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(trimmed));
  } catch (err) {
    console.error('Failed to save messages:', err);
  }
}

// Connection (SecureStore - sensitive token)
export async function loadConnection(): Promise<{
  gatewayUrl: string;
  token: string;
} | null> {
  try {
    const url = await SecureStore.getItemAsync(CONNECTION_URL_KEY);
    const token = await SecureStore.getItemAsync(CONNECTION_TOKEN_KEY);
    
    if (url && token) {
      return { gatewayUrl: url, token };
    }
    return null;
  } catch (err) {
    console.error('Failed to load connection:', err);
    return null;
  }
}

export async function saveConnection(connection: {
  gatewayUrl: string;
  token: string;
}): Promise<void> {
  try {
    await SecureStore.setItemAsync(CONNECTION_URL_KEY, connection.gatewayUrl);
    await SecureStore.setItemAsync(CONNECTION_TOKEN_KEY, connection.token);
  } catch (err) {
    console.error('Failed to save connection:', err);
  }
}

export async function clearConnection(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(CONNECTION_URL_KEY);
    await SecureStore.deleteItemAsync(CONNECTION_TOKEN_KEY);
  } catch (err) {
    console.error('Failed to clear connection:', err);
  }
}

// Voice preference (AsyncStorage - not sensitive)
export async function loadVoicePreference(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(VOICE_KEY);
  } catch (err) {
    console.error('Failed to load voice preference:', err);
    return null;
  }
}

export async function saveVoicePreference(voiceId: string): Promise<void> {
  try {
    await AsyncStorage.setItem(VOICE_KEY, voiceId);
  } catch (err) {
    console.error('Failed to save voice preference:', err);
  }
}
