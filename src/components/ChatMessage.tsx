import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Message } from '@/types';

interface ChatMessageProps {
  message: Message;
  onRetry?: (id: string) => void;
}

export function ChatMessage({ message, onRetry }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.agentContainer]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.agentBubble]}>
        <Text style={[styles.role, isUser ? styles.userRole : styles.agentRole]}>
          {isUser ? 'You' : 'Agent'} • {time}
        </Text>
        <Text style={styles.content}>{message.content}</Text>
        {message.status === 'pending' && (
          <View style={styles.statusContainer}>
            <Text style={styles.pending}>⏳ Sending...</Text>
          </View>
        )}
        {message.status === 'failed' && (
          <View style={styles.statusContainer}>
            <Text style={styles.failed}>⚠️ Failed</Text>
            {onRetry && (
              <TouchableOpacity onPress={() => onRetry(message.id)} style={styles.retryButton}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  userContainer: {
    alignItems: 'flex-start',
  },
  agentContainer: {
    alignItems: 'flex-end',
  },
  bubble: {
    maxWidth: '85%',
    padding: 12,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: '#222',
    borderBottomLeftRadius: 4,
  },
  agentBubble: {
    backgroundColor: '#0a84ff',
    borderBottomRightRadius: 4,
  },
  role: {
    fontSize: 12,
    marginBottom: 4,
  },
  userRole: {
    color: '#888',
  },
  agentRole: {
    color: 'rgba(255,255,255,0.7)',
  },
  content: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 22,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  pending: {
    color: '#888',
    fontSize: 12,
  },
  failed: {
    color: '#ff4444',
    fontSize: 12,
  },
  retryButton: {
    backgroundColor: 'rgba(255,68,68,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  retryText: {
    color: '#ff4444',
    fontSize: 12,
    fontWeight: '600',
  },
});
