import { router } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler } from 'react-native';

type UseBackHandlerOptions = {
  onBackPress?: () => void;
  enabled?: boolean;
};

export function useBackHandler({
  onBackPress,
  enabled = true,
}: UseBackHandlerOptions = {}) {
  useEffect(() => {
    if (!enabled) return;

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (onBackPress) {
          onBackPress();
        }
        router.back();
        return true; // Prevent default back action
      }
    );

    return () => backHandler.remove();
  }, [onBackPress, enabled]);
}
