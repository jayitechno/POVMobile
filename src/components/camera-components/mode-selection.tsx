import React from 'react';

import { Text, TouchableOpacity, View } from '@/components/ui';

import type { ModeSelectionProps } from './types';

export function ModeSelection({
  onToggleMode,
  cameraMode,
}: ModeSelectionProps) {
  return (
    <View className="top-4 mb-6 flex-row items-center justify-center">
      <TouchableOpacity
        onPress={() => onToggleMode('video')}
        className={`rounded-full px-4 py-2 ${
          cameraMode === 'video' ? 'bg-white' : ''
        }`}
      >
        <Text
          className={`font-metropolis-medium text-sm ${
            cameraMode === 'video' ? 'text-[#333232]' : 'text-white'
          }`}
        >
          Video
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => onToggleMode('photo')}
        className={`rounded-full px-4 py-2 ${
          cameraMode === 'photo' ? 'bg-white' : ''
        }`}
      >
        <Text
          className={`font-metropolis-medium text-sm ${
            cameraMode === 'photo' ? 'text-[#333232]' : 'text-white'
          }`}
        >
          Photo
        </Text>
      </TouchableOpacity>
    </View>
  );
}
