import { CameraView } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  type LayoutChangeEvent,
  StyleSheet,
} from 'react-native';
import { Image } from 'react-native-compressor';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CameraControls,
  PermissionScreen,
  RecordingTimer,
  useCameraSetup,
  useVideoRecording,
} from '@/components/camera-components';
import { colors, View } from '@/components/ui';
import useMediaPicker from '@/lib/hooks/use-media-picker';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Custom hook for gallery functionality
function useGalleryNavigation() {
  const { pickMultipleImageWithLibrary, media, resetMedia } = useMediaPicker();

  React.useEffect(() => {
    if (media) {
      if (Array.isArray(media) && media.length > 0) {
        // Handle multiple images with compression
        const compressImages = async () => {
          try {
            const compressedImageUris = await Promise.all(
              media.map(async (item) => {
                const compressedUri = await Image.compress(item.uri, {
                  quality: 0.8,
                  maxWidth: 1080,
                });
                return compressedUri;
              })
            );

            router.push({
              pathname: '/(app)/story-preview',
              params: {
                imageUris: JSON.stringify(compressedImageUris),
                isMultiple: 'true',
              },
            });
            resetMedia();
          } catch (error) {
            console.error('Error compressing images:', error);
            Alert.alert('Error', 'Failed to process images. Please try again.');
          }
        };

        compressImages();
      } else if (!Array.isArray(media)) {
        // Handle single image with compression
        const compressSingleImage = async () => {
          try {
            const compressedUri = await Image.compress(media.uri, {
              quality: 0.8,
              maxWidth: 1080,
            });

            router.push({
              pathname: '/(app)/story-preview',
              params: {
                imageUris: JSON.stringify([compressedUri]),
                isMultiple: 'false',
              },
            });
            resetMedia();
          } catch (error) {
            console.error('Error compressing image:', error);
            Alert.alert('Error', 'Failed to process image. Please try again.');
          }
        };

        compressSingleImage();
      }
    }
  }, [media, resetMedia]);

  const handleGallery = useCallback(async () => {
    await pickMultipleImageWithLibrary();
  }, [pickMultipleImageWithLibrary]);

  return { handleGallery };
}

export default function StoryCameraScreen() {
  const [isFocused, setIsFocused] = useState(false);
  const [cameraKey, setCameraKey] = useState(0);
  const [layoutReady, setLayoutReady] = useState(true);
  const [containerLayout, setContainerLayout] = useState({
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  });
  const captureInProgressRef = React.useRef(false);
  const [isCaptureInProgress, setIsCaptureInProgress] = useState(false);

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

  const {
    isRecording,
    timer,
    startRecording,
    stopRecording,
    cleanup,
    isCompressing,
  } = useVideoRecording(camera);

  const { handleGallery } = useGalleryNavigation();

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

  const handleClose = () => router.back();

  const releaseCaptureLock = () => {
    captureInProgressRef.current = false;
    setIsCaptureInProgress(false);
  };

  const handleCapture = async () => {
    if (!camera.current || !isCameraReady) return;

    try {
      if (captureInProgressRef.current) {
        return;
      }

      captureInProgressRef.current = true;
      setIsCaptureInProgress(true);

      if (cameraMode === 'photo') {
        const photo = await camera.current.takePictureAsync({
          quality: 1,
          skipProcessing: true,
        });

        if (photo?.uri) {
          // Compress the captured image
          const compressedImageUri = await Image.compress(photo.uri, {
            quality: 0.8,
            maxWidth: 1080,
          });
          router.push({
            pathname: '/(app)/story-preview',
            params: { imageUri: compressedImageUri },
          });
        }
      } else if (cameraMode === 'video') {
        if (isRecording) {
          stopRecording();
        } else {
          startRecording();
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture media. Please try again.', [
        { text: 'OK' },
      ]);
    } finally {
      releaseCaptureLock();
    }
  };

  if (!hasAllPermissions) {
    return (
      <PermissionScreen
        onRequestPermission={handleRequestPermission}
        message="Camera and microphone access are required to create stories"
        buttonLabel="Grant Permissions"
      />
    );
  }

  return (
    <View
      className="flex-1 bg-background"
      onLayout={handleLayout}
      style={{ width: '100%', height: '100%' }}
    >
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

      {isCompressing && (
        <View className="absolute inset-0 z-10 items-center justify-center bg-black/50">
          <ActivityIndicator size="large" color={colors.white} />
        </View>
      )}

      <CameraControls
        onClose={handleClose}
        onToggleFacing={toggleCameraPosition}
        onCapture={handleCapture}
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
