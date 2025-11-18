import { AntDesign } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer } from 'expo-video';
import React, { useEffect, useState } from 'react';
import { Alert, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCheckMedia, useUploadPost } from '@/api/posts';
import { MediaPreview } from '@/components/storyPreview/media-preview';
import { Button, Text, TouchableOpacity, View } from '@/components/ui';
import {
  design_editor_solution,
  isEditorAvailable,
  video_editor_solution,
} from '@/lib';
import { useBackHandler, useCurrentUserIdString } from '@/lib/hooks';

type PreviewTopControlsProps = {
  onClose: () => void;
  isEdited?: boolean;
};

function PreviewTopControls({ onClose }: PreviewTopControlsProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="absolute inset-x-0 z-10 px-6"
      style={{ paddingTop: insets.top + 10 }}
    >
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={onClose}
          className="rounded-full bg-black/50 p-2"
        >
          <AntDesign name="close" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

type PostActionsProps = {
  onEdit: () => void;
  onNext: () => void;
  isLoading?: boolean;
  uploadProgress?: number;
};

function PostActions({
  onEdit,
  onNext,
  isLoading = false,
  uploadProgress = 0,
}: PostActionsProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className="gap-3 px-4" style={{ paddingBottom: insets.bottom + 20 }}>
      {/* Upload Progress Display */}
      {isLoading && (
        <View className="mb-4">
          <View className="mb-2 h-2 w-full overflow-hidden rounded-full bg-white/20">
            <View
              className="h-full bg-purple"
              style={{
                width: uploadProgress < 100 ? `${uploadProgress}%` : '100%',
                opacity: uploadProgress >= 100 ? 0.7 : 1,
              }}
            />
          </View>
          <Text className="text-center text-sm text-white">
            {uploadProgress < 100
              ? `Uploading... ${uploadProgress}%`
              : 'Processing...'}
          </Text>
        </View>
      )}

      <View className="flex-row gap-3">
        <Button
          label="Edit"
          onPress={onEdit}
          variant="outline"
          className="flex-1 border-purple"
          textClassName="text-purple"
          disabled={isLoading}
        />
        <Button
          label="Next"
          onPress={onNext}
          className="flex-1"
          loading={isLoading}
        />
      </View>
    </View>
  );
}

export default function PostPreviewScreen() {
  const { imageUri, videoUri, editedMediaUri, isEdited } =
    useLocalSearchParams<{
      imageUri?: string;
      videoUri?: string;
      editedMediaUri?: string;
      isEdited?: string;
    }>();

  // Upload progress state
  const [uploadProgress, setUploadProgress] = useState(0);
  // Check media progress state
  const [checkProgress, setCheckProgress] = useState(0);

  // Determine media type and current media URI
  const isVideo = Boolean(videoUri);
  const currentMediaUri = editedMediaUri || videoUri || imageUri || '';
  const isMediaEdited = isEdited === 'true';

  // Get current user ID for editor
  const currentUserId = useCurrentUserIdString();

  // Upload post mutation
  const uploadPost = useUploadPost();
  const checkMedia = useCheckMedia();
  const [showVerificationModal, setShowVerificationModal] =
    React.useState(false);

  // Video player instance for video preview
  const player = useVideoPlayer(isVideo ? currentMediaUri : '', (player) => {
    if (isVideo) {
      player.loop = true;
      player.muted = false;
      player.play();
    }
  });

  // Update player when media URI changes (e.g., after editing)
  useEffect(() => {
    if (isVideo && player && currentMediaUri) {
      player.replace(currentMediaUri);
      player.muted = false;
      player.play();
    }
  }, [isVideo, player, currentMediaUri]);

  // Check if media (image or video) is real or fake (AI generated) when screen loads
  // Only check original media, not edited media (edited media will always be detected as fake)
  useEffect(() => {
    if (currentMediaUri && !isMediaEdited) {
      const fileExtension = isVideo ? 'mp4' : 'jpg';
      const fileName = `check_${Date.now()}.${fileExtension}`;
      const mimeType = isVideo ? 'video/mp4' : 'image/jpeg';

      const file = {
        uri: currentMediaUri,
        type: mimeType,
        name: fileName,
      };

      // Reset progress before starting check
      setCheckProgress(0);

      checkMedia.mutate(
        {
          files: file,
          onUploadProgress: setCheckProgress,
        },
        {
          onSuccess: (response) => {
            const result = response.data[Object.keys(response.data)[0]];
            setCheckProgress(100);
            if (result === 'FAKE') {
              setShowVerificationModal(true);
            }
          },
          onError: (error) => {
            console.error('Failed to check media:', error);
            setCheckProgress(0);
          },
        }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMediaUri, isVideo, isMediaEdited]);

  useBackHandler({
    onBackPress: () => {
      // Handle any cleanup if needed
      return false;
    },
  });

  const handleClose = () => {
    router.back();
  };

  const handleEdit = async () => {
    try {
      if (!currentMediaUri) {
        Alert.alert('Error', 'No media to edit');
        return;
      }

      if (!isEditorAvailable()) {
        Alert.alert('Error', 'Editor is not available on this device');
        return;
      }

      // Open appropriate editor
      let result;
      if (isVideo) {
        result = await video_editor_solution(
          currentMediaUri,
          undefined,
          currentUserId
        );
      } else {
        result = await design_editor_solution(
          currentMediaUri,
          undefined,
          currentUserId
        );
      }

      // Handle successful edit
      if (result?.artifact) {
        router.replace({
          pathname: '/(app)/post-preview',
          params: {
            imageUri: isVideo ? undefined : result.artifact,
            videoUri: isVideo ? result.artifact : undefined,
            editedMediaUri: result.artifact,
            isEdited: 'true',
            thumbnail: result.thumbnail || '',
          },
        });
      }
    } catch (error) {
      console.error('Editor error:', error);
      Alert.alert('Error', 'Failed to open editor. Please try again.');
    }
  };

  const handleNext = (): void => {
    if (!currentMediaUri) {
      Alert.alert('Error', 'No media available to upload.');
      return;
    }

    if (uploadPost.isPending) {
      return;
    }

    const fileExtension = isVideo ? 'mp4' : 'jpg';
    const fileName = `post_${Date.now()}.${fileExtension}`;
    const mimeType = isVideo ? 'video/mp4' : 'image/jpeg';

    const file = {
      uri: currentMediaUri,
      type: mimeType,
      name: fileName,
    };

    // Reset progress before starting upload
    setUploadProgress(0);

    uploadPost.mutate(
      {
        files: file,
        onUploadProgress: setUploadProgress, // Add progress tracking
      },
      {
        onSuccess: (response) => {
          const uploadedMedia = response.data?.[0];

          if (!uploadedMedia) return;

          router.push({
            pathname: '/create-post',
            params: {
              mediaUri: currentMediaUri,
              isVideo: isVideo.toString(),
              uploadedFileUrl: uploadedMedia.file || '',
              uploadedId: uploadedMedia.id?.toString() || '',
              isEdited: isMediaEdited.toString(),
            },
          });
          setUploadProgress(0); // Reset progress
        },
        onError: () => {
          console.log('Error', 'Failed to upload post. Please try again.');
          setUploadProgress(0); // Reset progress on error
        },
      }
    );
  };

  return (
    <View className="flex-1 bg-black">
      <PreviewTopControls onClose={handleClose} />

      <View className="flex-1 items-center justify-center px-4">
        <MediaPreview
          isVideo={isVideo}
          player={player}
          uploadedMediaUrl={null}
          localMediaUri={currentMediaUri}
        />

        {/* Loading overlay for media verification */}
        {checkMedia.isPending && (
          <View className="absolute inset-0 items-center justify-center bg-black/70">
            <View className="w-full max-w-sm items-center justify-center rounded-2xl bg-black/80 px-6 py-14">
              <View className="mb-4 w-full">
                <View className="mb-2 h-2 w-full overflow-hidden rounded-full bg-white/20">
                  <View
                    className="h-full bg-purple"
                    style={{
                      width: checkProgress < 100 ? `${checkProgress}%` : '100%',
                      opacity: checkProgress >= 100 ? 0.7 : 1,
                    }}
                  />
                </View>
                <Text className="mt-4 text-center text-sm text-white">
                  {checkProgress < 100
                    ? `Checking ${isVideo ? 'video' : 'image'}... ${checkProgress}%`
                    : 'Processing...'}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {!checkMedia.isPending && !checkMedia.isError && (
        <PostActions
          onEdit={handleEdit}
          onNext={handleNext}
          isLoading={uploadPost.isPending}
          uploadProgress={uploadProgress}
        />
      )}
      <Modal
        visible={showVerificationModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowVerificationModal(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/60 px-6">
          <View className="w-full max-w-sm justify-center rounded-3xl bg-background p-6">
            <Text className="text-center font-metropolis-semibold text-2xl text-white">
              Verification Failed!
            </Text>
            <Text className="mt-2 text-center text-base text-white/80">
              This media appears to be AI-generated. Please try another file.
            </Text>
            <Button
              label="Got it"
              onPress={() => {
                setShowVerificationModal(false);
                router.back();
              }}
              className="mt-6"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
