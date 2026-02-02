import { useState, useCallback, useEffect, useRef } from 'react';
import { ConnectionState, GatewayMessage } from '@/types';

interface UseWebSocketOptions {
  url: string | null;
  token: string | null;
  onMessage?: (message: GatewayMessage) => void;
}

export function useWebSocket({ url, token, onMessage }: UseWebSocketOptions) {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);

  const connect = useCallback(() => {
    if (!url || !token) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    setConnectionState('connecting');

    try {
      const ws = new WebSocket(url);

      ws.onopen = () => {
        setConnectionState('connected');
        reconnectAttempts.current = 0;
        
        // Send auth token
        ws.send(JSON.stringify({ type: 'auth', token }));
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data) as GatewayMessage;
          onMessage?.(message);
        } catch (err) {
          console.error('Failed to parse message:', err);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      ws.onclose = () => {
        setConnectionState('disconnected');
        wsRef.current = null;
        
        // Attempt to reconnect with exponential backoff
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
        reconnectAttempts.current++;
        
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, delay);
      };

      wsRef.current = ws;
    } catch (err) {
      console.error('Failed to connect:', err);
      setConnectionState('disconnected');
    }
  }, [url, token, onMessage]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnectionState('disconnected');
  }, []);

  const send = useCallback((message: GatewayMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
      return true;
    }
    return false;
  }, []);

  // Connect when URL/token change
  useEffect(() => {
    if (url && token) {
      connect();
    }
    return () => {
      disconnect();
    };
  }, [url, token]);

  return {
    connectionState,
    connect,
    disconnect,
    send,
  };
}
