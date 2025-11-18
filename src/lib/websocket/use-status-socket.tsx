import { useEffect, useState } from 'react';

import { statusSocket } from './status-socket';
import type { StatusEvent, StatusSocketState } from './types';

type UseStatusSocketOptions = {
  token: string;
  enabled?: boolean;
};

type UseStatusSocketReturn = {
  state: StatusSocketState;
  isConnected: boolean;
  error: string | null;
  onStatusUpdate: (callback: (event: StatusEvent) => void) => () => void;
};

export function useStatusSocket({
  token,
  enabled = true,
}: UseStatusSocketOptions): UseStatusSocketReturn {
  const [state, setState] = useState<StatusSocketState>('disconnected');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !token) {
      return;
    }

    console.log('🔌 Setting up Status WebSocket listeners');

    // Sync with current socket state
    setState(statusSocket.getState());

    // Set up state change listener
    const unsubscribeState = statusSocket.onStateChange((newState) => {
      console.log('📡 Status state changed to:', newState);
      setState(newState);
    });

    // Set up error listener
    const unsubscribeError = statusSocket.onError((errorMessage) => {
      setError(errorMessage);
    });

    // Connect to status socket
    statusSocket.connect(token);

    // Cleanup on unmount
    return () => {
      console.log('🔌 Cleaning up Status WebSocket listeners');
      unsubscribeState();
      unsubscribeError();
      // Don't disconnect here as it's a global connection
    };
  }, [token, enabled]);

  const onStatusUpdate = (callback: (event: StatusEvent) => void) => {
    return statusSocket.onStatusUpdate(callback);
  };

  return {
    state,
    isConnected: state === 'connected',
    error,
    onStatusUpdate,
  };
}
