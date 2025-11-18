import { useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { useRef } from 'react';
import { Alert, Linking } from 'react-native';

type UsePermissionHandlingOptions = {
  includeMicrophone?: boolean;
};

export function usePermissionHandling(
  options: UsePermissionHandlingOptions = {}
) {
  const { includeMicrophone = false } = options;

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] =
    useMicrophonePermissions();

  const hasCameraPermission = cameraPermission?.granted ?? false;
  const hasMicrophonePermission = microphonePermission?.granted ?? false;

  const alertShownRef = useRef(false);

  const handleRequestPermission = async () => {
    const cameraResult = await requestCameraPermission();
    let microphoneResult = { granted: true };

    if (includeMicrophone) {
      microphoneResult = await requestMicrophonePermission();
    }

    if (
      !cameraResult.granted ||
      (includeMicrophone && !microphoneResult.granted)
    ) {
      // Prevent multiple alerts from being shown simultaneously
      if (alertShownRef.current) return;

      alertShownRef.current = true;

      const title = includeMicrophone
        ? 'Permissions Required'
        : 'Camera Permission Required';

      const message = includeMicrophone
        ? 'Camera and microphone access are required to create stories with video.'
        : 'Please enable camera access in your device settings to use this feature.';

      // Add a small delay to ensure UI is stable before showing alert
      setTimeout(() => {
        Alert.alert(
          title,
          message,
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {
                alertShownRef.current = false;
              },
            },
            {
              text: 'Open Settings',
              onPress: async () => {
                try {
                  await Linking.openSettings();
                } catch (error) {
                  console.error('Failed to open settings:', error);
                } finally {
                  alertShownRef.current = false;
                }
              },
            },
          ],
          {
            cancelable: true,
            onDismiss: () => {
              alertShownRef.current = false;
            },
          }
        );
      }, 100);
    }
  };

  const hasAllPermissions = includeMicrophone
    ? hasCameraPermission && hasMicrophonePermission
    : hasCameraPermission;

  return {
    hasAllPermissions,
    handleRequestPermission,
  };
}
