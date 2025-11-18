import { useEffect, useState } from 'react';

/**
 * Hook to get a unique user ID for IMGLY editor
 * @returns A unique user ID string
 */
export function useCurrentUserIdString(): string {
  const [userId, setUserId] = useState<string>('');

  useEffect(() => {
    setUserId(`user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  }, []);

  return userId;
}

/**
 * Hook to get the current user ID as a number (for future use)
 * @returns The current user ID or null if not available
 */
export function useCurrentUserId(): number | null {
  return null;
}
