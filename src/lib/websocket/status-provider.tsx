import React, { createContext, useContext, useEffect, useState } from 'react';

import { useAuth } from '@/lib/auth';

import type { StatusEvent, UserStatus } from './types';
import { useStatusSocket } from './use-status-socket';

type UserStatusMap = Record<number, UserStatus>;

interface StatusContextType {
  userStatuses: UserStatusMap;
  isStatusConnected: boolean;
}

const StatusContext = createContext<StatusContextType | undefined>(undefined);

export function StatusProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  const [userStatuses, setUserStatuses] = useState<UserStatusMap>({});

  const { isConnected, onStatusUpdate } = useStatusSocket({
    token: token?.access || '',
    enabled: !!token?.access,
  });

  useEffect(() => {
    if (!isConnected) return;

    console.log('🔌 Status socket connected, setting up status listener');

    const unsubscribe = onStatusUpdate((event: StatusEvent) => {
      console.log('📨 Status update received:', event);

      // Handle chat_status_update (the actual event from server)
      if (
        event.type === 'chat_status_update' &&
        event.data?.user?.id &&
        event.data?.status
      ) {
        console.log(
          `🟢 Setting user ${event.data.user.id} status to: ${event.data.status}`
        );
        setUserStatuses((prev) => ({
          ...prev,
          [event.data?.user?.id!]: event.data?.status!,
        }));
      }
      // Handle user_status_update (fallback)
      else if (
        event.type === 'user_status_update' &&
        event.user_id &&
        event.status
      ) {
        setUserStatuses((prev) => ({
          ...prev,
          [event.user_id!]: event.status!,
        }));
      }
    });

    return unsubscribe;
  }, [isConnected, onStatusUpdate]);

  const value: StatusContextType = {
    userStatuses,
    isStatusConnected: isConnected,
  };

  return (
    <StatusContext.Provider value={value}>{children}</StatusContext.Provider>
  );
}

export function useUserStatus() {
  const context = useContext(StatusContext);
  if (context === undefined) {
    throw new Error('useUserStatus must be used within a StatusProvider');
  }
  return context;
}

export function useUserStatusById(userId: number): UserStatus | null {
  const { userStatuses } = useUserStatus();
  return userStatuses[userId] || null;
}
