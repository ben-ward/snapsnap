import { useState, useCallback, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { ConnectionState, GatewayMessage } from '@/types';

interface UseWebSocketOptions {
  url: string | null;
  token: string | null;
  onMessage?: (message: GatewayMessage) => void;
  onConnected?: () => void;
}

const MAX_RECONNECT_DELAY = 30000; // 30 seconds
const INITIAL_RECONNECT_DELAY = 1000; // 1 second

export function useWebSocket({ url, token, onMessage, onConnected }: UseWebSocketOptions) {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const shouldReconnect = useRef(true);
  const isNetworkAvailable = useRef(true);

  const connect = useCallback(() => {
    if (!url || !token) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    if (!isNetworkAvailable.current) {
      setConnectionState('disconnected');
      return;
    }

    setConnectionState('connecting');

    try {
      const ws = new WebSocket(url);

      ws.onopen = () => {
        setConnectionState('connected');
        reconnectAttempts.current = 0;
        
        // Send auth token
        ws.send(JSON.stringify({ type: 'auth', token }));
        onConnected?.();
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
        wsRef.current = null;
        
        if (!shouldReconnect.current) {
          setConnectionState('disconnected');
          return;
        }

        // Only attempt reconnect if network is available
        if (isNetworkAvailable.current) {
          setConnectionState('connecting');
          
          // Exponential backoff with jitter
          const baseDelay = Math.min(
            INITIAL_RECONNECT_DELAY * Math.pow(2, reconnectAttempts.current),
            MAX_RECONNECT_DELAY
          );
          const jitter = Math.random() * 1000;
          const delay = baseDelay + jitter;
          
          reconnectAttempts.current++;
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        } else {
          setConnectionState('disconnected');
        }
      };

      wsRef.current = ws;
    } catch (err) {
      console.error('Failed to connect:', err);
      setConnectionState('disconnected');
    }
  }, [url, token, onMessage, onConnected]);

  const disconnect = useCallback(() => {
    shouldReconnect.current = false;
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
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

  // Handle network state changes
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const wasAvailable = isNetworkAvailable.current;
      isNetworkAvailable.current = state.isConnected ?? false;

      // Network came back - try to reconnect
      if (!wasAvailable && isNetworkAvailable.current && shouldReconnect.current) {
        if (url && token && connectionState === 'disconnected') {
          reconnectAttempts.current = 0; // Reset backoff
          connect();
        }
      }
    });

    return () => unsubscribe();
  }, [url, token, connectionState, connect]);

  // Handle app state changes (background/foreground)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active' && shouldReconnect.current) {
        // App came to foreground - check connection
        if (url && token && wsRef.current?.readyState !== WebSocket.OPEN) {
          reconnectAttempts.current = 0;
          connect();
        }
      }
    });

    return () => subscription.remove();
  }, [url, token, connect]);

  // Connect when URL/token change
  useEffect(() => {
    if (url && token) {
      shouldReconnect.current = true;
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
    isNetworkAvailable: isNetworkAvailable.current,
  };
}
