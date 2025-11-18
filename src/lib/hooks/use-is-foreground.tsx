import { useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

/**
 * Hook to check if the app is in the foreground
 * @returns boolean indicating if the app is in the foreground
 */
export function useIsForeground(): boolean {
  const [isForeground, setIsForeground] = useState(
    AppState.currentState === 'active'
  );

  useEffect(() => {
    const onChange = (state: AppStateStatus) => {
      setIsForeground(state === 'active');
    };

    const subscription = AppState.addEventListener('change', onChange);

    return () => {
      subscription.remove();
    };
  }, []);

  return isForeground;
}

export default useIsForeground;
