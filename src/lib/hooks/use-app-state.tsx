import { useCallback, useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

interface UseAppStateOptions {
  onForeground?: () => void;
  onBackground?: () => void;
  onInactive?: () => void;
  onChange?: (state: AppStateStatus) => void;
}

interface UseAppStateReturn {
  appState: AppStateStatus;
  isActive: boolean;
  isBackground: boolean;
  isInactive: boolean;
}

export const useAppState = (
  options: UseAppStateOptions = {}
): UseAppStateReturn => {
  const { onForeground, onBackground, onInactive, onChange } = options;
  const [appState, setAppState] = useState<AppStateStatus>(
    AppState.currentState
  );

  const handleAppStateChange = useCallback(
    (nextAppState: AppStateStatus): void => {
      const previousState = appState;

      // Call the general onChange callback
      onChange?.(nextAppState);

      // Handle specific state transitions
      if (
        previousState.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        onForeground?.();
      } else if (nextAppState === 'background') {
        onBackground?.();
      } else if (nextAppState === 'inactive') {
        onInactive?.();
      }

      setAppState(nextAppState);
    },
    [appState, onChange, onForeground, onBackground, onInactive]
  );

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );

    return (): void => {
      subscription?.remove();
    };
  }, [handleAppStateChange]);

  return {
    appState,
    isActive: appState === 'active',
    isBackground: appState === 'background',
    isInactive: appState === 'inactive',
  };
};
