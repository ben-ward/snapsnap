import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatList } from '@/components/ChatList';
import { PTTButton } from '@/components/PTTButton';
import { ConnectionStatus } from '@/components/ConnectionStatus';
import { useConversation } from '@/hooks/useConversation';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { useEffect } from 'react';

export default function ChatScreen() {
  const { messages, addMessage } = useConversation();
  const { connectionState, send } = useWebSocket();
  const { startListening, stopListening, transcript, isListening } = useSpeechRecognition();
  const { speak, stop: stopSpeaking, isSpeaking } = useSpeechSynthesis();

  // When transcript is finalized, send to gateway
  const handlePTTRelease = async () => {
    stopListening();
    
    if (transcript.trim()) {
      // Add user message
      addMessage({
        role: 'user',
        content: transcript,
        status: connectionState === 'connected' ? 'sent' : 'pending',
      });
      
      // Send to gateway
      if (connectionState === 'connected') {
        send({ type: 'message', content: transcript });
      }
    }
  };

  // When PTT pressed, stop any playing TTS and start listening
  const handlePTTPress = () => {
    if (isSpeaking) {
      stopSpeaking();
    }
    startListening();
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ConnectionStatus state={connectionState} />
      <ChatList messages={messages} />
      <View style={styles.pttContainer}>
        <PTTButton
          onPressIn={handlePTTPress}
          onPressOut={handlePTTRelease}
          isListening={isListening}
          transcript={transcript}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  pttContainer: {
    padding: 20,
    paddingBottom: 10,
  },
});
