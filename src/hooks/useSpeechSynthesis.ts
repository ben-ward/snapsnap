import { useState, useCallback, useEffect } from 'react';
import * as Speech from 'expo-speech';

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceId, setVoiceId] = useState<string | null>(null);

  // Check if speaking periodically
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isSpeaking) {
      interval = setInterval(async () => {
        const speaking = await Speech.isSpeakingAsync();
        if (!speaking) {
          setIsSpeaking(false);
        }
      }, 100);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSpeaking]);

  const speak = useCallback(
    async (text: string) => {
      // Stop any current speech first
      await Speech.stop();

      setIsSpeaking(true);

      Speech.speak(text, {
        voice: voiceId ?? undefined,
        onDone: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
      });
    },
    [voiceId]
  );

  const stop = useCallback(async () => {
    await Speech.stop();
    setIsSpeaking(false);
  }, []);

  const setVoice = useCallback((id: string | null) => {
    setVoiceId(id);
  }, []);

  return {
    isSpeaking,
    speak,
    stop,
    setVoice,
    voiceId,
  };
}
