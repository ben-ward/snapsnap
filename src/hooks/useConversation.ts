import { useState, useCallback, useEffect } from 'react';
import { Message, MessageRole, MessageStatus } from '@/types';
import { loadMessages, saveMessages } from '@/services/storage';

export function useConversation() {
  const [messages, setMessages] = useState<Message[]>([]);

  // Load messages on mount
  useEffect(() => {
    loadMessages().then(setMessages);
  }, []);

  // Save messages when they change
  useEffect(() => {
    if (messages.length > 0) {
      saveMessages(messages);
    }
  }, [messages]);

  const addMessage = useCallback(
    (message: Omit<Message, 'id' | 'timestamp'>) => {
      const newMessage: Message = {
        ...message,
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, newMessage]);
      return newMessage.id;
    },
    []
  );

  const updateMessageStatus = useCallback(
    (id: string, status: MessageStatus) => {
      setMessages((prev) =>
        prev.map((msg) => (msg.id === id ? { ...msg, status } : msg))
      );
    },
    []
  );

  // Get all pending messages (for retry on reconnect)
  const getPendingMessages = useCallback(() => {
    return messages.filter((msg) => msg.status === 'pending' && msg.role === 'user');
  }, [messages]);

  // Mark all pending as failed
  const markPendingAsFailed = useCallback(() => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.status === 'pending' ? { ...msg, status: 'failed' } : msg
      )
    );
  }, []);

  // Retry a failed message (changes status back to pending)
  const retryMessage = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === id && msg.status === 'failed'
          ? { ...msg, status: 'pending' }
          : msg
      )
    );
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    saveMessages([]);
  }, []);

  return {
    messages,
    addMessage,
    updateMessageStatus,
    getPendingMessages,
    markPendingAsFailed,
    retryMessage,
    clearMessages,
  };
}
