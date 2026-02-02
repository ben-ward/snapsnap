import { useState, useCallback, useEffect } from 'react';
import { Connection, ConnectionState } from '@/types';
import { loadConnection, saveConnection, clearConnection } from '@/services/storage';

export function useConnection() {
  const [connection, setConnection] = useState<Connection | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved connection on mount
  useEffect(() => {
    loadConnection()
      .then((saved) => {
        if (saved) {
          setConnection({
            ...saved,
            state: 'disconnected',
          });
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const connect = useCallback(async (url: string, token: string) => {
    const newConnection: Connection = {
      gatewayUrl: url,
      token,
      state: 'connecting',
      lastConnected: null,
    };

    setConnection(newConnection);
    await saveConnection({ gatewayUrl: url, token });
  }, []);

  const updateState = useCallback((state: ConnectionState) => {
    setConnection((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        state,
        lastConnected: state === 'connected' ? Date.now() : prev.lastConnected,
      };
    });
  }, []);

  const disconnect = useCallback(async () => {
    await clearConnection();
    setConnection(null);
  }, []);

  return {
    connection,
    isLoading,
    connect,
    updateState,
    disconnect,
  };
}
