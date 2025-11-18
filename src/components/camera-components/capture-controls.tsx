import { Entypo, Ionicons } from '@expo/vector-icons';
import React from 'react';

import { colors, TouchableOpacity, View } from '@/components/ui';

import type { CaptureControlsProps } from './types';

export function CaptureControls({
  onCapture,
  onToggleFacing,
  onGallery,
  cameraMode,
  isCameraReady,
  isRecording = false,
  isCaptureDisabled = false,
}: CaptureControlsProps) {
  const isDisabled = !isCameraReady || isCaptureDisabled;

  return (
    <View className="mb-4 flex-row items-center justify-between">
      {/* Gallery Button */}
      <TouchableOpacity
        onPress={onGallery}
        className="rounded-full bg-black/50 p-3"
        style={{ width: 60, height: 60 }}
      >
        <View className="flex-1 items-center justify-center">
          <Entypo name="images" size={28} color={colors.white} />
        </View>
      </TouchableOpacity>

      {/* Capture Button */}
      <TouchableOpacity
        onPress={onCapture}
        className={`rounded-full p-2 ${
          isDisabled ? 'bg-gray-400' : 'bg-white'
        }`}
        style={{ width: 80, height: 80 }}
        disabled={isDisabled}
      >
        <View
          className={`flex-1 rounded-full border-4 ${
            cameraMode === 'photo'
              ? 'border-gray-300 bg-white'
              : isRecording
                ? 'border-red-500 bg-white'
                : 'border-red-500 bg-red-500'
          }`}
        />
      </TouchableOpacity>

      {/* Camera Flip Button */}
      <TouchableOpacity
        onPress={onToggleFacing}
        className="rounded-full bg-black/50 p-3"
        style={{ width: 60, height: 60 }}
      >
        <View className="flex-1 items-center justify-center">
          <Ionicons name="camera-reverse" size={26} color="white" />
        </View>
      </TouchableOpacity>
    </View>
  );
}
