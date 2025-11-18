import React from 'react';

import { Button, FocusAwareStatusBar, Text, View } from '@/components/ui';

import type { PermissionScreenProps } from './types';

export function PermissionScreen({
  onRequestPermission,
  message = 'Camera access is required to use this feature',
  buttonLabel = 'Grant Camera Permission',
}: PermissionScreenProps) {
  return (
    <View className="flex-1 bg-background">
      <FocusAwareStatusBar />
      <View className="flex-1 items-center justify-center px-6">
        <Text className="mb-4 text-center font-metropolis-medium text-lg text-white">
          {message}
        </Text>
        <Button label={buttonLabel} onPress={onRequestPermission} />
      </View>
    </View>
  );
}
