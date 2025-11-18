import React from 'react';

import { Text, View } from '@/components/ui';

import type { RecordingTimerProps } from './types';

export function RecordingTimer({ seconds, insets }: RecordingTimerProps) {
  const min = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const sec = (seconds % 60).toString().padStart(2, '0');

  return (
    <View
      className="absolute left-1/2 z-10 h-10 w-20 -translate-x-1/2 items-center justify-center rounded-full bg-black/60"
      style={{ top: insets.top + 24 }}
      pointerEvents="none"
    >
      <Text className="font-metropolis-medium text-lg text-red-500">{`${min}:${sec}`}</Text>
    </View>
  );
}
