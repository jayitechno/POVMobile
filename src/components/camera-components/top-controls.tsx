import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TouchableOpacity, View } from '@/components/ui';

import type { TopControlsProps } from './types';

export function TopControls({
  onClose,
  onToggleFlash,
  flash,
  cameraPosition,
}: TopControlsProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="absolute inset-x-0 top-0 z-10 flex-row items-center justify-between px-6"
      style={{ paddingTop: insets.top + 10 }}
    >
      <TouchableOpacity
        onPress={onClose}
        className="rounded-full bg-black/50 p-3"
      >
        <Ionicons name="close" size={24} color="white" />
      </TouchableOpacity>

      {cameraPosition === 'back' && (
        <TouchableOpacity
          onPress={onToggleFlash}
          className="rounded-full bg-black/50 p-3"
        >
          <Ionicons
            name={flash ? 'flash' : 'flash-off'}
            size={24}
            color={flash ? '#FFD700' : 'white'}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}
