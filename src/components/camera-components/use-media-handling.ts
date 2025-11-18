import type { CameraView } from 'expo-camera';
import { router } from 'expo-router';
import React from 'react';
import { Alert } from 'react-native';
import { Image } from 'react-native-compressor';

import useMediaPicker from '@/lib/hooks/use-media-picker';

type CaptureParams = {
  camera: React.RefObject<CameraView | null>;
  isCameraReady: boolean;
  cameraMode: 'photo' | 'video';
  isRecording: boolean;
  startRecording: () => void;
  stopRecording: () => void;
};

type UseMediaHandlingOptions = {
  /** Whether to allow video selection from gallery. Defaults to false (images only) */
  allowVideos?: boolean;
};

export function useMediaHandling(options: UseMediaHandlingOptions = {}) {
  const { allowVideos = false } = options;
  const { pickImageWithLibrary, media, resetMedia } = useMediaPicker({
    allowVideos,
  });
  const captureInProgressRef = React.useRef(false);
  const [isCaptureInProgress, setIsCaptureInProgress] =
    React.useState<boolean>(false);

  // Navigate to preview when media is selected from gallery
  React.useEffect(() => {
    if (media && !Array.isArray(media)) {
      const isVideo = media.type === 'video';
      router.push({
        pathname: '/(app)/post-preview',
        params: {
          imageUri: !isVideo ? media.uri : undefined,
          videoUri: isVideo ? media.uri : undefined,
        },
      });
      resetMedia(); // Reset the media state after navigation
    }
  }, [media, resetMedia]);

  const releaseCaptureLock = () => {
    captureInProgressRef.current = false;
    setIsCaptureInProgress(false);
  };

  const handleCapture = async (params: CaptureParams) => {
    const {
      camera,
      isCameraReady,
      cameraMode,
      isRecording,
      startRecording,
      stopRecording,
    } = params;

    if (!camera.current || !isCameraReady) {
      return;
    }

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
          const compressedImageUri = await Image.compress(photo.uri, {
            quality: 0.8,
            maxWidth: 1080,
          });

          router.push({
            pathname: '/(app)/post-preview',
            params: { imageUri: compressedImageUri },
          });
        }
      } else if (cameraMode === 'video') {
        await (isRecording ? stopRecording() : startRecording());
      }
    } catch (error) {
      console.error('Error capturing media:', error);
      Alert.alert('Error', 'Failed to capture media. Please try again.');
    } finally {
      releaseCaptureLock();
    }
  };

  const handleGallery = async () => {
    await pickImageWithLibrary();
  };

  return {
    handleCapture,
    handleGallery,
    isCaptureInProgress,
  };
}
