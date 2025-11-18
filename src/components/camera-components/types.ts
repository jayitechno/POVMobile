import type { CameraType } from 'expo-camera';

export type CameraMode = 'photo' | 'video';

export type TopControlsProps = {
  onClose: () => void;
  onToggleFlash: () => void;
  flash: boolean;
  cameraPosition: CameraType;
};

export type ModeSelectionProps = {
  onToggleMode: (mode: CameraMode) => void;
  cameraMode: CameraMode;
};

export type CaptureControlsProps = {
  onCapture: () => void;
  onToggleFacing: () => void;
  onGallery: () => void;
  cameraMode: CameraMode;
  isCameraReady: boolean;
  // Optional props for story camera
  isRecording?: boolean;
  isCaptureDisabled?: boolean;
};

export type CameraControlsProps = {
  onClose: () => void;
  onToggleFacing: () => void;
  onCapture: () => void;
  onToggleMode: (mode: CameraMode) => void;
  onToggleFlash: () => void;
  onGallery: () => void;
  cameraMode: CameraMode;
  flash: boolean;
  isCameraReady: boolean;
  cameraPosition: CameraType;
  // Optional props for story camera
  isRecording?: boolean;
  isCaptureDisabled?: boolean;
};

export type PermissionScreenProps = {
  onRequestPermission: () => void;
  // Optional custom message for different camera screens
  message?: string;
  buttonLabel?: string;
};

export type RecordingTimerProps = {
  seconds: number;
  insets: any;
};
