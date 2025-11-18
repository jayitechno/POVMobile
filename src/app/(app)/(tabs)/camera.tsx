import { CameraView } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions, type LayoutChangeEvent, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CameraControls,
  PermissionScreen,
  RecordingTimer,
  useCameraSetup,
  useMediaHandling,
  useVideoRecording,
} from '@/components/camera-components';
import { FocusAwareStatusBar, View } from '@/components/ui';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function CameraScreen() {
  const [isFocused, setIsFocused] = useState(false);
  const [cameraKey, setCameraKey] = useState(0);
  const [layoutReady, setLayoutReady] = useState(true);
  const [containerLayout, setContainerLayout] = useState({
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  });

  const {
    cameraPosition,
    cameraMode,
    flash,
    isCameraReady,
    hasAllPermissions,
    handleRequestPermission,
    camera,
    toggleCameraPosition,
    selectCameraMode,
    toggleFlash,
    handleCameraInitialized,
    resetCameraState,
  } = useCameraSetup({ includeMicrophone: true });

  const insets = useSafeAreaInsets();

  const { isRecording, timer, startRecording, stopRecording, cleanup } =
    useVideoRecording(camera, { navigateToPreview: '/(app)/post-preview' });

  const { handleCapture, handleGallery, isCaptureInProgress } =
    useMediaHandling({
      allowVideos: true,
    });

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      // Don't reset layoutReady here - let onLayout or useEffect handle it
      setCameraKey((prev) => prev + 1);
      return () => {
        setIsFocused(false);
        setLayoutReady(false);
        resetCameraState();
        cleanup();
      };
    }, [cleanup, resetCameraState])
  );

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setContainerLayout({ width, height });
      setLayoutReady(true);
    }
  }, []);

  // Ensure layoutReady is set when screen is focused (fallback if onLayout doesn't fire)
  useEffect(() => {
    if (isFocused) {
      // Set layoutReady immediately when focused, or use a small timeout as fallback
      if (!layoutReady) {
        const timer = setTimeout(() => {
          setLayoutReady(true);
        }, 50);
        return () => clearTimeout(timer);
      }
    }
  }, [isFocused, layoutReady]);

  const onCapture = () => {
    handleCapture({
      camera,
      isCameraReady,
      cameraMode,
      isRecording,
      startRecording,
      stopRecording,
    });
  };

  const handleClose = () => {
    router.navigate('/(app)/(tabs)/');
  };

  if (!hasAllPermissions) {
    return <PermissionScreen onRequestPermission={handleRequestPermission} />;
  }

  return (
    <View
      className="flex-1 bg-background"
      onLayout={handleLayout}
      style={{ width: '100%', height: '100%' }}
    >
      <FocusAwareStatusBar />

      {cameraMode === 'video' && isRecording && (
        <RecordingTimer seconds={timer} insets={insets} />
      )}

      {isFocused && layoutReady && (
        <CameraView
          key={`camera-${cameraKey}`}
          ref={camera}
          style={[
            StyleSheet.absoluteFill,
            {
              width: containerLayout.width,
              height: containerLayout.height,
            },
          ]}
          facing={cameraPosition}
          mode={cameraMode === 'photo' ? 'picture' : 'video'}
          enableTorch={flash && cameraPosition === 'back'}
          onCameraReady={handleCameraInitialized}
        />
      )}

      <CameraControls
        onClose={handleClose}
        onToggleFacing={toggleCameraPosition}
        onCapture={onCapture}
        onToggleMode={selectCameraMode}
        onToggleFlash={toggleFlash}
        onGallery={handleGallery}
        cameraMode={cameraMode}
        flash={flash}
        isRecording={isRecording}
        isCameraReady={isCameraReady}
        cameraPosition={cameraPosition}
        isCaptureDisabled={isCaptureInProgress}
      />
    </View>
  );
}
