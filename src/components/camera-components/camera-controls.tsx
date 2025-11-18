import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { View } from '@/components/ui';

import { CaptureControls } from './capture-controls';
import { ModeSelection } from './mode-selection';
import { TopControls } from './top-controls';
import type { CameraControlsProps } from './types';

export function CameraControls({
  onClose,
  onToggleFacing,
  onCapture,
  onToggleMode,
  onToggleFlash,
  onGallery,
  cameraMode,
  flash,
  isCameraReady,
  cameraPosition,
  isRecording = false,
  isCaptureDisabled = false,
}: CameraControlsProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className="absolute inset-0 flex-1">
      <TopControls
        onClose={onClose}
        onToggleFlash={onToggleFlash}
        flash={flash}
        cameraPosition={cameraPosition}
      />

      <View
        className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-[#1D1D1DCC] px-6 py-4"
        style={{ paddingBottom: insets.bottom > 0 ? insets.bottom : 20 }}
      >
        <CaptureControls
          onCapture={onCapture}
          onToggleFacing={onToggleFacing}
          onGallery={onGallery}
          cameraMode={cameraMode}
          isCameraReady={isCameraReady}
          isRecording={isRecording}
          isCaptureDisabled={isCaptureDisabled}
        />
        <ModeSelection onToggleMode={onToggleMode} cameraMode={cameraMode} />
      </View>
    </View>
  );
}
