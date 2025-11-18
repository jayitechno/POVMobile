import {
  type ImagePickerAsset,
  launchCameraAsync,
  launchImageLibraryAsync,
  useCameraPermissions,
} from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Linking } from 'react-native';

type MediaPickerResult = ImagePickerAsset | ImagePickerAsset[] | null;

type PermissionType = 'Media' | 'Camera';

type PermissionStateValue = 'undetermined' | 'granted' | 'denied' | 'limited';

type PermissionStatus = {
  granted: boolean;
  canAskAgain: boolean;
  status?: PermissionStateValue;
  accessPrivileges?: 'all' | 'limited' | 'none';
};

type UseMediaPickerOptions = {
  /**
   * Custom aspect ratio for image editing [width, height].
   * If not provided, allows free-form cropping (no aspect ratio lock).
   * Set to null or undefined for free-form cropping.
   * Example: [9, 16] for portrait, [16, 9] for landscape, [1, 1] for square
   */
  aspectRatio?: [number, number] | null;
  /** Whether to allow editing images after selection. Defaults to true */
  allowsEditing?: boolean;
  /** Image quality from 0 to 1. Defaults to 1 (highest quality) */
  quality?: number;
  /** Maximum number of images for multiple selection. Defaults to 5 */
  selectionLimit?: number;
  /** Whether to allow video selection. Defaults to false (images only) */
  allowVideos?: boolean;
};

function isPermissionAccepted(status: PermissionStatus | null): boolean {
  if (!status) {
    return false;
  }

  const isGrantedStatus =
    status.status === 'granted' ||
    status.status === 'limited' ||
    status.accessPrivileges === 'all' ||
    status.accessPrivileges === 'limited';

  return status.granted || isGrantedStatus;
}

const usePermissions = () => {
  const [mediaStatus, requestMediaPermission, getMediaPermission] =
    MediaLibrary.usePermissions();
  const [cameraStatus, requestCameraPermission, getCameraPermission] =
    useCameraPermissions();
  const alertShownRef = useRef(false);

  useEffect(() => {
    if (!getMediaPermission && !getCameraPermission) {
      return;
    }

    const handleAppStateChange = async (nextAppState: string) => {
      if (nextAppState !== 'active') {
        return;
      }

      try {
        await Promise.all([getMediaPermission?.(), getCameraPermission?.()]);
        console.log(
          '🔄 App became active, refreshed permission status for media and camera'
        );
      } catch (error) {
        console.error('Error refreshing permissions:', error);
      }
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );

    return () => {
      subscription.remove();
    };
  }, [getMediaPermission, getCameraPermission]);

  const showSettingsAlert = useCallback((permissionType: PermissionType) => {
    // Prevent multiple alerts from being shown simultaneously
    if (alertShownRef.current) return;

    alertShownRef.current = true;

    // Add a small delay to ensure UI is stable before showing alert
    setTimeout(() => {
      Alert.alert(
        `${permissionType} Permission Required`,
        `Please enable ${permissionType.toLowerCase()} access in your device settings to use this feature.`,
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
  }, []);

  const handlePermissionRequest = useCallback(
    async ({
      permissionStatus,
      requestPermission,
      permissionType,
      getLatestPermission,
    }: {
      permissionStatus: PermissionStatus | null;
      requestPermission: () => Promise<PermissionStatus>;
      permissionType: PermissionType;
      getLatestPermission?: () => Promise<PermissionStatus | null>;
    }): Promise<boolean> => {
      console.log(
        `🔍 Checking ${permissionType} permission:`,
        permissionStatus
      );

      // Check if permission is already granted
      if (isPermissionAccepted(permissionStatus)) {
        console.log(`✅ ${permissionType} permission already granted`);
        return true;
      }

      try {
        console.log(`📝 Requesting ${permissionType} permission...`);
        const permission = await requestPermission();

        // Small delay to ensure system updates permission status
        await new Promise((resolve) => setTimeout(resolve, 200));

        const refreshedPermission =
          (await getLatestPermission?.()) ?? permission;

        console.log(`📝 Permission result:`, refreshedPermission);

        if (!isPermissionAccepted(refreshedPermission)) {
          // Only show settings alert if we truly can't ask again
          if (!refreshedPermission.canAskAgain) {
            console.log(
              `⚠️ Cannot ask for ${permissionType} permission again, showing settings alert`
            );
            showSettingsAlert(permissionType);
          } else {
            console.log(`❌ ${permissionType} permission denied by user`);
          }
          return false;
        }

        console.log(`✅ ${permissionType} permission granted`);
        return true;
      } catch (error) {
        console.error(`Error requesting ${permissionType} permission:`, error);
        return false;
      }
    },
    [showSettingsAlert]
  );

  return {
    mediaStatus,
    requestMediaPermission,
    getMediaPermission,
    cameraStatus,
    requestCameraPermission,
    getCameraPermission,
    handlePermissionRequest,
  };
};

/**
 * Hook for picking images from camera or library with configurable aspect ratio.
 * Supports free-form cropping (no aspect ratio lock) by default.
 *
 * @param options Configuration options for image picking
 * @returns Object with media picker methods and current media state
 *
 * @example
 * // Free-form cropping (no aspect ratio lock)
 * const { pickImageWithLibrary } = useMediaPicker();
 *
 * @example
 * // Use custom square aspect ratio
 * const { pickImageWithCamera } = useMediaPicker({ aspectRatio: [1, 1] });
 *
 * @example
 * // Use custom landscape aspect ratio
 * const { pickImageWithLibrary } = useMediaPicker({ aspectRatio: [16, 9] });
 */
const useMediaPicker = (options: UseMediaPickerOptions = {}) => {
  const [media, setMedia] = useState<MediaPickerResult>(null);
  const {
    mediaStatus,
    requestMediaPermission,
    getMediaPermission,
    cameraStatus,
    requestCameraPermission,
    getCameraPermission,
    handlePermissionRequest,
  } = usePermissions();

  const {
    aspectRatio = null, // Default to free-form cropping
    allowsEditing = true,
    quality = 1,
    selectionLimit = 5,
    allowVideos = false,
  } = options;

  const pickImageWithLibrary = useCallback(async (): Promise<void> => {
    console.log('📱 Starting image library picker...');

    const hasPermission = await handlePermissionRequest({
      permissionStatus: mediaStatus,
      requestPermission: requestMediaPermission,
      permissionType: 'Media',
      getLatestPermission: getMediaPermission,
    });

    if (!hasPermission) {
      console.log('❌ Media permission not granted, aborting image picker');
      return;
    }

    console.log('✅ Media permission confirmed, launching image library...');

    try {
      const pickerOptions: any = {
        mediaTypes: allowVideos ? ['images', 'videos'] : ['images'],
        allowsEditing: allowVideos ? false : allowsEditing, // Disable editing for videos
        quality,
      };

      // Only add aspect ratio if it's specified (allows free-form cropping when null)
      if (aspectRatio && !allowVideos) {
        pickerOptions.aspect = aspectRatio;
      }

      const result = await launchImageLibraryAsync(pickerOptions);

      if (!result.canceled) {
        setMedia(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking image from library:', error);
    }
  }, [
    mediaStatus,
    requestMediaPermission,
    getMediaPermission,
    handlePermissionRequest,
    allowsEditing,
    quality,
    aspectRatio,
    allowVideos,
  ]);

  const pickMultipleImageWithLibrary = useCallback(async (): Promise<void> => {
    const hasPermission = await handlePermissionRequest({
      permissionStatus: mediaStatus,
      requestPermission: requestMediaPermission,
      permissionType: 'Media',
      getLatestPermission: getMediaPermission,
    });
    if (!hasPermission) return;

    try {
      const pickerOptions: any = {
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality,
        selectionLimit,
      };

      // Only add aspect ratio if it's specified (allows free-form cropping when null)
      if (aspectRatio) {
        pickerOptions.aspect = aspectRatio;
      }

      const result = await launchImageLibraryAsync(pickerOptions);

      if (
        !result.canceled &&
        Array.isArray(result.assets) &&
        result.assets.length > 0
      ) {
        setMedia(result.assets);
      }
    } catch (error) {
      console.error('Error picking multiple images from library:', error);
    }
  }, [
    mediaStatus,
    requestMediaPermission,
    getMediaPermission,
    handlePermissionRequest,
    quality,
    selectionLimit,
    aspectRatio,
  ]);

  const pickImageWithCamera = useCallback(async (): Promise<void> => {
    console.log('📷 Starting camera picker...');

    const hasPermission = await handlePermissionRequest({
      permissionStatus: cameraStatus,
      requestPermission: requestCameraPermission,
      permissionType: 'Camera',
      getLatestPermission: getCameraPermission,
    });

    if (!hasPermission) {
      console.log('❌ Camera permission not granted, aborting camera picker');
      return;
    }

    console.log('✅ Camera permission confirmed, launching camera...');

    try {
      const pickerOptions: any = {
        mediaTypes: ['images'],
        allowsEditing,
        quality,
      };

      // Only add aspect ratio if it's specified (allows free-form cropping when null)
      if (aspectRatio) {
        pickerOptions.aspect = aspectRatio;
      }

      const result = await launchCameraAsync(pickerOptions);

      if (!result.canceled) {
        setMedia(result.assets[0]);
      }
    } catch (error) {
      console.error('Error taking photo with camera:', error);
    }
  }, [
    cameraStatus,
    requestCameraPermission,
    getCameraPermission,
    handlePermissionRequest,
    allowsEditing,
    quality,
    aspectRatio,
  ]);

  const resetMedia = useCallback(() => setMedia(null), []);

  return {
    media,
    pickImageWithLibrary,
    pickImageWithCamera,
    pickMultipleImageWithLibrary,
    resetMedia,
  };
};

export default useMediaPicker;
