import { useState, useCallback, useEffect } from 'react';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from '@jamsch/expo-speech-recognition';

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Handle speech results
  useSpeechRecognitionEvent('result', (event) => {
    const result = event.results[event.resultIndex];
    if (result) {
      setTranscript(result[0].transcript);
    }
  });

  // Handle errors
  useSpeechRecognitionEvent('error', (event) => {
    setError(event.error);
    setIsListening(false);
  });

  // Handle end of speech
  useSpeechRecognitionEvent('end', () => {
    setIsListening(false);
  });

  const startListening = useCallback(async () => {
    try {
      setError(null);
      setTranscript('');

      // Request permission if needed
      const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!result.granted) {
        setError('Microphone permission denied');
        return;
      }

      // Start recognition
      ExpoSpeechRecognitionModule.start({
        lang: 'en-US',
        interimResults: true,
        continuous: true,
      });
      
      setIsListening(true);
    } catch (err) {
      setError('Failed to start speech recognition');
      console.error(err);
    }
  }, []);

  const stopListening = useCallback(() => {
    ExpoSpeechRecognitionModule.stop();
    setIsListening(false);
  }, []);

  return {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
  };
}
