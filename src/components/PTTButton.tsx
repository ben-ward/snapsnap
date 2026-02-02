import { StyleSheet, Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

interface PTTButtonProps {
  onPressIn: () => void;
  onPressOut: () => void;
  isListening: boolean;
  transcript: string;
}

export function PTTButton({ onPressIn, onPressOut, isListening, transcript }: PTTButtonProps) {
  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPressIn();
  };

  const handlePressOut = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPressOut();
  };

  return (
    <View style={styles.container}>
      {/* Live transcript preview */}
      {isListening && transcript && (
        <View style={styles.transcriptContainer}>
          <Text style={styles.transcript} numberOfLines={2}>
            {transcript}
          </Text>
        </View>
      )}
      
      {/* PTT Button */}
      <Pressable
        style={[styles.button, isListening && styles.buttonActive]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Text style={styles.icon}>{isListening ? '🎙️' : '🎤'}</Text>
        <Text style={styles.label}>
          {isListening ? 'Listening...' : 'Hold to Talk'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  transcriptContainer: {
    backgroundColor: '#222',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    width: '100%',
  },
  transcript: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    height: 80,
    backgroundColor: '#222',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  buttonActive: {
    backgroundColor: '#0a84ff',
  },
  icon: {
    fontSize: 28,
  },
  label: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
