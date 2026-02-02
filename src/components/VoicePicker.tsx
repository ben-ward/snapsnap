import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import * as Speech from 'expo-speech';

interface Voice {
  identifier: string;
  name: string;
  language: string;
}

export function VoicePicker() {
  const [voices, setVoices] = useState<Voice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string | null>(null);

  useEffect(() => {
    loadVoices();
  }, []);

  const loadVoices = async () => {
    const availableVoices = await Speech.getAvailableVoicesAsync();
    // Filter to English voices for now
    const englishVoices = availableVoices
      .filter((v) => v.language.startsWith('en'))
      .slice(0, 10); // Limit to 10 voices
    setVoices(englishVoices);
  };

  const handleSelect = (voiceId: string) => {
    setSelectedVoice(voiceId);
    // TODO: Save to storage
  };

  const handlePreview = (voiceId: string) => {
    Speech.speak('Hello! This is how I sound.', {
      voice: voiceId,
    });
  };

  return (
    <View style={styles.container}>
      {voices.map((voice) => (
        <TouchableOpacity
          key={voice.identifier}
          style={[
            styles.voiceItem,
            selectedVoice === voice.identifier && styles.voiceItemSelected,
          ]}
          onPress={() => handleSelect(voice.identifier)}
        >
          <View style={styles.voiceInfo}>
            <Text style={styles.voiceName}>{voice.name}</Text>
            <Text style={styles.voiceLanguage}>{voice.language}</Text>
          </View>
          <TouchableOpacity
            style={styles.previewButton}
            onPress={() => handlePreview(voice.identifier)}
          >
            <Text style={styles.previewText}>▶️</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}
      {voices.length === 0 && (
        <Text style={styles.loading}>Loading voices...</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  voiceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#222',
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  voiceItemSelected: {
    borderColor: '#0a84ff',
  },
  voiceInfo: {
    flex: 1,
  },
  voiceName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  voiceLanguage: {
    color: '#888',
    fontSize: 14,
    marginTop: 2,
  },
  previewButton: {
    padding: 8,
  },
  previewText: {
    fontSize: 20,
  },
  loading: {
    color: '#888',
    textAlign: 'center',
    padding: 20,
  },
});
