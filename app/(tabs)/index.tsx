import { StyleSheet, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatList } from '@/components/ChatList';
import { PTTButton } from '@/components/PTTButton';
import { ConnectionStatus } from '@/components/ConnectionStatus';
import { useConversation } from '@/hooks/useConversation';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useConnection } from '@/hooks/useConnection';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { useEffect, useCallback, useRef } from 'react';
import { GatewayMessage } from '@/types';

export default function ChatScreen() {
  const { messages, addMessage, updateMessageStatus, getPendingMessages, retryMessage } = useConversation();
  const { connection } = useConnection();
  const { startListening, stopListening, transcript, isListening } = useSpeechRecognition();
  const { speak, stop: stopSpeaking, isSpeaking } = useSpeechSynthesis();
  
  const pendingMessageId = useRef<string | null>(null);

  // Handle incoming messages from gateway
  const handleGatewayMessage = useCallback((message: GatewayMessage) => {
    if (message.type === 'response' && message.content) {
      // Add agent response
      addMessage({
        role: 'agent',
        content: message.content,
        status: 'sent',
      });
      
      // Speak the response
      speak(message.content);
    }
  }, [addMessage, speak]);

  // Handle successful connection - send any pending messages
  const handleConnected = useCallback(() => {
    const pending = getPendingMessages();
    pending.forEach((msg) => {
      send({ type: 'message', content: msg.content });
      updateMessageStatus(msg.id, 'sent');
    });
  }, [getPendingMessages, updateMessageStatus]);

  const { connectionState, send } = useWebSocket({
    url: connection?.gatewayUrl ?? null,
    token: connection?.token ?? null,
    onMessage: handleGatewayMessage,
    onConnected: handleConnected,
  });

  // Handle retry of failed message
  const handleRetry = useCallback((messageId: string) => {
    const message = messages.find((m) => m.id === messageId);
    if (message && connectionState === 'connected') {
      updateMessageStatus(messageId, 'sent');
      send({ type: 'message', content: message.content });
    } else {
      retryMessage(messageId); // Mark as pending, will be sent on reconnect
    }
  }, [messages, connectionState, send, updateMessageStatus, retryMessage]);

  // When transcript is finalized, send to gateway
  const handlePTTRelease = async () => {
    stopListening();
    
    const text = transcript.trim();
    
    // Edge case: empty transcription
    if (!text) {
      // Optionally show a brief "Didn't catch that" message
      // For now, just silently return
      return;
    }
    
    // Add user message
    const messageId = addMessage({
      role: 'user',
      content: text,
      status: connectionState === 'connected' ? 'sent' : 'pending',
    });
    
    // Send to gateway
    if (connectionState === 'connected') {
      const sent = send({ type: 'message', content: text });
      if (!sent) {
        updateMessageStatus(messageId, 'pending');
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
      <ChatList messages={messages} onRetry={handleRetry} />
      <View style={styles.pttContainer}>
        {isSpeaking && (
          <View style={styles.speakingIndicator}>
            <Text style={styles.speakingText}>🔊 Speaking...</Text>
          </View>
        )}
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
  speakingIndicator: {
    backgroundColor: '#1a1a1a',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  speakingText: {
    color: '#0a84ff',
    fontSize: 14,
    fontWeight: '500',
  },
});
