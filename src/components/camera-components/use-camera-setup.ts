import type { CameraType, CameraView } from 'expo-camera';
import { useCallback, useRef, useState } from 'react';

import type { CameraMode } from './types';
import { usePermissionHandling } from './use-permission-handling';

type UseCameraSetupOptions = {
  includeMicrophone?: boolean;
};

export function useCameraSetup(options: UseCameraSetupOptions = {}) {
  const { includeMicrophone = false } = options;

  const [cameraPosition, setCameraPosition] = useState<CameraType>('back');
  const [cameraMode, setCameraMode] = useState<CameraMode>('photo');
  const [flash, setFlash] = useState<boolean>(false);
  const [isCameraReady, setIsCameraReady] = useState(false);

  const { hasAllPermissions, handleRequestPermission } = usePermissionHandling({
    includeMicrophone,
  });

  const camera = useRef<CameraView | null>(null);

  const toggleCameraPosition = useCallback(() => {
    setCameraPosition((current) => {
      const newPosition = current === 'back' ? 'front' : 'back';
      // Turn off flash when switching to front camera
      if (newPosition === 'front') {
        setFlash(false);
      }
      return newPosition;
    });
  }, []);

  const selectCameraMode = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
  }, []);

  const toggleFlash = useCallback(() => {
    setFlash((current) => !current);
  }, []);

  const handleCameraInitialized = useCallback(() => {
    setIsCameraReady(true);
  }, []);

  const resetCameraState = useCallback(() => {
    setIsCameraReady(false);
  }, []);

  return {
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
  };
}
