import React from 'react';

import { FocusAwareStatusBar, Text, View } from '@/components/ui';

type LoadingScreenProps = {
  message?: string;
  backgroundColor?: string;
};

export function LoadingScreen({
  message = 'Loading camera...',
  backgroundColor = 'bg-background',
}: LoadingScreenProps) {
  return (
    <View className={`flex-1 ${backgroundColor}`}>
      <FocusAwareStatusBar />
      <View className="flex-1 items-center justify-center">
        <Text className="font-metropolis-medium text-lg text-white">
          {message}
        </Text>
      </View>
    </View>
  );
}
