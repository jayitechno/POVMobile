import type { CameraView } from 'expo-camera';
import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { Video } from 'react-native-compressor';

type VideoRecordingOptions = {
  navigateToPreview?: string;
};

// Separate utility functions
const createErrorMessage = (error: any): string => {
  if (error.code === 'capture/no-data') {
    return 'Recording failed - no data received. Please try again.';
  } else if (error.code === 'capture/insufficient-storage') {
    return 'Not enough storage space to record video.';
  }
  return 'Failed to record video. Please try again.';
};

const getVideoCompressionOptions = () => ({
  compressionMethod: 'auto' as const,
  minimumFileSizeForCompress: 2,
});

// Custom hook for timer management
const useRecordingTimer = () => {
  const [timer, setTimer] = useState<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentTimerRef = useRef<number>(0);

  const startTimer = useCallback((onMaxReached: () => void) => {
    setTimer(0);
    currentTimerRef.current = 0;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    timerRef.current = setInterval(() => {
      currentTimerRef.current += 1;
      setTimer(currentTimerRef.current);

      if (currentTimerRef.current >= 30) {
        onMaxReached();
      }
    }, 1000);
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resetTimer = useCallback(() => {
    clearTimer();
    setTimer(0);
    currentTimerRef.current = 0;
  }, [clearTimer]);

  return { timer, startTimer, clearTimer, resetTimer };
};

// Custom hook for video compression
const useVideoCompression = () => {
  const [isCompressing, setIsCompressing] = useState<boolean>(false);

  const compressVideo = useCallback(async (videoUri: string) => {
    try {
      setIsCompressing(true);
      const compressedVideoUri = await Video.compress(
        videoUri,
        getVideoCompressionOptions(),
        (progress) => {
          console.log(
            'Compression progress:',
            Math.round(progress * 100) + '%'
          );
        }
      );
      return compressedVideoUri;
    } catch (error) {
      console.error('Video compression failed:', error);
      return videoUri;
    } finally {
      setIsCompressing(false);
    }
  }, []);

  return { isCompressing, compressVideo };
};

// Main hook
export function useVideoRecording(
  camera: React.RefObject<CameraView | null>,
  options: VideoRecordingOptions = {}
) {
  const { navigateToPreview = '/(app)/story-preview' } = options;

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const recordingInProgressRef = useRef<boolean>(false);

  const { timer, startTimer, clearTimer, resetTimer } = useRecordingTimer();
  const { isCompressing, compressVideo } = useVideoCompression();

  const resetRecordingState = useCallback(() => {
    clearTimer();
    setIsRecording(false);
    recordingInProgressRef.current = false;
  }, [clearTimer]);

  const handleRecordingFinished = useCallback(
    async (video: any) => {
      resetRecordingState();

      if (video && video.uri) {
        try {
          const originalVideoUri = video.uri;
          console.log('Processing video:', originalVideoUri);

          const compressedVideoUri = await compressVideo(originalVideoUri);
          console.log('Video compressed successfully');

          router.push({
            pathname: navigateToPreview,
            params: { videoUri: compressedVideoUri },
          });
        } catch (error) {
          console.error('Error processing video:', error);
          Alert.alert('Error', 'Failed to process video. Please try again.');
        }
      }
    },
    [resetRecordingState, compressVideo, navigateToPreview]
  );

  const stopRecording = useCallback(async () => {
    if (!camera.current || !recordingInProgressRef.current) return;

    try {
      recordingInProgressRef.current = false;
      console.log('Stopping video recording...');
      await camera.current.stopRecording();
      resetRecordingState();
    } catch (error) {
      console.error('Error stopping recording:', error);
      resetRecordingState();
    }
  }, [camera, resetRecordingState]);

  const startRecording = useCallback(async () => {
    if (!camera.current || isRecording || recordingInProgressRef.current) {
      return;
    }

    try {
      console.log('Starting video recording...');
      setIsRecording(true);
      recordingInProgressRef.current = true;

      setTimeout(async () => {
        if (camera.current && recordingInProgressRef.current) {
          startTimer(stopRecording);

          try {
            const video = await camera.current.recordAsync({
              maxDuration: 30,
            });

            if (video) {
              await handleRecordingFinished(video);
            }
          } catch (error) {
            console.error('Recording error:', error);
            const errorMessage = createErrorMessage(error);
            Alert.alert('Recording Error', errorMessage);
            resetRecordingState();
          }
        }
      }, 300);
    } catch (error) {
      console.error('Failed to start recording:', error);
      resetRecordingState();
    }
  }, [
    camera,
    isRecording,
    startTimer,
    stopRecording,
    handleRecordingFinished,
    resetRecordingState,
  ]);

  const cleanup = useCallback(async () => {
    if (recordingInProgressRef.current && camera.current) {
      try {
        await camera.current.stopRecording();
      } catch (error) {
        console.error('Error stopping recording during cleanup:', error);
      }
    }

    resetRecordingState();
    resetTimer();
  }, [camera, resetRecordingState, resetTimer]);

  return {
    isRecording,
    timer,
    isCompressing,
    startRecording,
    stopRecording,
    cleanup,
  };
}
