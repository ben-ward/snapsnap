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

  const clearMessages = useCallback(() => {
    setMessages([]);
    saveMessages([]);
  }, []);

  return {
    messages,
    addMessage,
    updateMessageStatus,
    clearMessages,
  };
}
