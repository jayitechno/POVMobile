import { AntDesign, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer } from 'expo-video';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { queryClient } from '@/api';
import { useCreateStory } from '@/api/story';
import { MediaPreview } from '@/components/storyPreview/media-preview';
import { StoryOverlay } from '@/components/storyPreview/story-overlay';
import {
  Button,
  Image,
  showSuccessMessage,
  Text,
  TouchableOpacity,
  View,
} from '@/components/ui';
import { useBackHandler } from '@/lib/hooks';
import { useMultipleStoryUpload } from '@/lib/hooks/use-story-upload';
import { type TaggedPerson, useTaggedPeople } from '@/lib/tagged-people';

type PreviewTopControlsProps = {
  onClose: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onShowOptions: () => void;
  showOptions: boolean;
  onAddLocation: () => void;
  onTag: () => void;
};

function PreviewTopControls({
  onClose,
  soundEnabled,
  onToggleSound,
  onShowOptions,
  showOptions,
  onAddLocation,
  onTag,
}: PreviewTopControlsProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="absolute inset-x-0 z-10 px-6"
      style={{ paddingTop: insets.top + 10 }}
    >
      <View className="flex-row items-center justify-between">
        <TouchableOpacity
          onPress={onClose}
          className="rounded-full bg-black/50 p-2"
        >
          <AntDesign name="close" size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onToggleSound}
          className="flex-row items-center rounded-full bg-white px-3 py-2"
        >
          <Ionicons
            name={soundEnabled ? 'musical-notes' : 'musical-notes-outline'}
            size={16}
            color="#000"
          />
          <Text className="ml-1 font-metropolis-medium text-sm text-black">
            Sounds
          </Text>
        </TouchableOpacity>

        <View className="relative">
          <TouchableOpacity
            className="rounded-full bg-black/50 p-2"
            onPress={onShowOptions}
          >
            {showOptions ? (
              <Ionicons name="close" size={24} color="white" />
            ) : (
              <Ionicons name="ellipsis-horizontal" size={24} color="white" />
            )}
          </TouchableOpacity>

          {showOptions && (
            <View className="absolute right-0 top-12 w-40 rounded-xl bg-background p-2">
              <TouchableOpacity
                className="flex-row items-center rounded-lg bg-white/10 p-3"
                onPress={onAddLocation}
              >
                <Ionicons name="location-outline" size={20} color="white" />
                <Text className="ml-2 font-metropolis-medium text-sm text-white">
                  Add Location
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="mt-2 flex-row items-center rounded-lg bg-white/10 p-3"
                onPress={onTag}
              >
                <Ionicons name="person-outline" size={20} color="white" />
                <Text className="ml-2 font-metropolis-medium text-sm text-white">
                  Tag
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

type ImageGalleryProps = {
  isMultipleStories: boolean;
  imageUris: string[];
  currentIndex: number;
  onImageSelect: (index: number) => void;
};

function ImageGallery({
  isMultipleStories,
  imageUris,
  currentIndex,
  onImageSelect,
}: ImageGalleryProps) {
  if (!isMultipleStories || imageUris.length <= 1) return null;

  return (
    <View className="flex-1 pr-3">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 4, alignItems: 'center' }}
        className="flex-row"
      >
        {imageUris.map((uri, index) => {
          const isSelected = currentIndex === index;
          const borderClass = isSelected ? 'border-white' : 'border-gray-500';

          return (
            <TouchableOpacity
              key={index}
              onPress={() => onImageSelect(index)}
              className={`mr-2 h-14 overflow-hidden rounded-lg border-2 ${borderClass}`}
            >
              <Image
                source={{ uri }}
                className="h-14 w-10 rounded-lg"
                contentFit="cover"
              />
              {isSelected && <View className="absolute inset-0 bg-white/20" />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

type ShareSectionProps = {
  onShare: () => void;
  isLoading: boolean;
  isMultipleStories: boolean;
  imageUris: string[];
  currentIndex: number;
  onImageSelect: (index: number) => void;
};

function ShareSection({
  onShare,
  isLoading,
  isMultipleStories,
  imageUris,
  currentIndex,
  onImageSelect,
}: ShareSectionProps) {
  const insets = useSafeAreaInsets();

  if (!isMultipleStories || imageUris.length <= 1) {
    // Show full width button for single image
    return (
      <View className="px-4" style={{ paddingBottom: insets.bottom + 20 }}>
        <Button label="Share Story" onPress={onShare} loading={isLoading} />
      </View>
    );
  }

  // Show gallery layout for multiple images
  return (
    <View
      className="flex-row items-center px-4"
      style={{ paddingBottom: insets.bottom + 20 }}
    >
      <ImageGallery
        isMultipleStories={isMultipleStories}
        imageUris={imageUris}
        currentIndex={currentIndex}
        onImageSelect={onImageSelect}
      />
      <View className="w-36">
        <Button label="Share Story" onPress={onShare} loading={isLoading} />
      </View>
    </View>
  );
}

// Helper function to handle story sharing logic
function useStorySharing(storyIds: number[], uploadedMediaUrl: string | null) {
  const createStoryMutation = useCreateStory();
  const { getTaggedPeopleForImage, clearAllTaggedPeople } = useTaggedPeople();

  const formatTaggedUser = (user: TaggedPerson) => {
    if (!user.position) {
      return {
        user_id: user.user_id,
        username: user.username,
      };
    }

    return {
      user_id: user.user_id,
      username: user.username,
      position: {
        x: user.position.x,
        y: user.position.y,
      },
    };
  };

  const handleShare = () => {
    if (!uploadedMediaUrl || storyIds.length === 0) {
      Alert.alert('Error', 'Please wait for the story to finish processing');
      return;
    }

    // Create the story data with per-image tagged users according to CreateStoryRequest type
    const storyData = storyIds.map((id, index) => {
      const taggedPeople = getTaggedPeopleForImage(index);

      // Format the tagged users according to API requirements
      const formattedTaggedUsers =
        taggedPeople.length > 0
          ? taggedPeople.map((user) => formatTaggedUser(user))
          : undefined;

      return {
        id,
        tagged_users: formattedTaggedUsers,
      };
    });

    createStoryMutation.mutate(storyData, {
      onSuccess: (response) => {
        showSuccessMessage(response?.message || 'Stories shared successfully!');
        clearAllTaggedPeople();

        // Invalidate story feed queries to refresh the story list
        queryClient.invalidateQueries({ queryKey: ['story', 'feed'] });
        queryClient.invalidateQueries({ queryKey: ['story'] });

        // Also invalidate profile queries to update has_active_stories status
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        queryClient.invalidateQueries({ queryKey: ['profile', 'my-profile'] });

        // Force refetch the story feed to ensure immediate update
        queryClient.refetchQueries({ queryKey: ['story', 'feed'] });

        router.dismissAll();
        router.replace('/(app)/(tabs)/');
      },
      onError: (error) => {
        console.log('Failed to create stories:', error);
      },
    });
  };

  const clearTaggedPeople = () => {
    clearAllTaggedPeople();
  };

  return {
    handleShare,
    isShareLoading: createStoryMutation.isPending,
    clearTaggedPeople,
  };
}

// Hook to handle upload errors
function useUploadErrorHandler(
  hasError: boolean,
  clearTaggedPeople: () => void
) {
  useEffect(() => {
    if (hasError) {
      clearTaggedPeople();
      router.back();
    }
  }, [hasError, clearTaggedPeople]);
}

export default function StoryPreviewScreen() {
  const { imageUri, videoUri, imageUris, isMultiple } = useLocalSearchParams<{
    imageUri?: string;
    videoUri?: string;
    imageUris?: string;
    isMultiple?: string;
  }>();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showOptions, setShowOptions] = useState(false);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);

  // Parse multiple images if available
  const parsedImageUris = imageUris ? JSON.parse(imageUris) : [];
  const isMultipleStories = isMultiple === 'true' && parsedImageUris.length > 0;

  // Determine media type and current media
  const isVideo = Boolean(videoUri);
  const mediaUri = isMultipleStories
    ? parsedImageUris[currentStoryIndex]
    : videoUri || imageUri || '';

  // Upload hook - use multiple upload for both single and multiple images
  const mediaUrisForUpload = isMultipleStories
    ? parsedImageUris
    : mediaUri
      ? [mediaUri]
      : [];
  const uploadResult = useMultipleStoryUpload(mediaUrisForUpload);

  // Use appropriate upload results
  const { uploadedMediaUrl, isLoading } = {
    uploadedMediaUrl: uploadResult.uploadedMediaUrls[currentStoryIndex] || null,
    isLoading: uploadResult.isLoading,
  };

  // Story sharing logic
  const { handleShare, isShareLoading, clearTaggedPeople } = useStorySharing(
    uploadResult.storyIds,
    uploadedMediaUrl
  );

  // Handle upload errors - go back to previous screen
  useUploadErrorHandler(uploadResult.hasError, clearTaggedPeople);

  // Video player instance for video preview
  const player = useVideoPlayer(
    isVideo ? uploadedMediaUrl || mediaUri : '',
    (player) => {
      if (isVideo) {
        player.loop = true;
        player.muted = !soundEnabled;
      }
    }
  );

  // Update player when uploaded media URL changes
  useEffect(() => {
    if (isVideo && player && uploadedMediaUrl) {
      player.replace(uploadedMediaUrl);
      player.play();
    }
  }, [isVideo, player, uploadedMediaUrl]);

  useBackHandler({
    onBackPress: () => {
      clearTaggedPeople();
    },
  });

  const handleClose = () => {
    clearTaggedPeople();
    router.back();
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => !prev);
    if (player) player.muted = soundEnabled;
  };

  const handleShowOptions = () => {
    setShowOptions((prev) => !prev);
  };

  const handleAddLocation = () => {
    setShowOptions(false);
    router.push('/(app)/add-location');
  };

  const handleTag = () => {
    setShowOptions(false);
    router.push({
      pathname: '/(app)/tag-people',
      params: { imageIndex: currentStoryIndex.toString() },
    });
  };

  const handleImageSelect = (index: number) => {
    setCurrentStoryIndex(index);
  };

  return (
    <View className="flex-1 bg-background">
      <PreviewTopControls
        onClose={handleClose}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onShowOptions={handleShowOptions}
        showOptions={showOptions}
        onAddLocation={handleAddLocation}
        onTag={handleTag}
      />

      {isLoading ? (
        <View className="absolute inset-0 flex-1 items-center justify-center bg-black">
          <ActivityIndicator size="large" color="white" />
          <Text className="mt-4 font-metropolis-medium text-white">
            Processing your story...
          </Text>
        </View>
      ) : (
        <View className="relative flex-1 items-center justify-center px-4">
          <MediaPreview
            isVideo={isVideo}
            player={player}
            uploadedMediaUrl={uploadedMediaUrl}
            localMediaUri={mediaUri}
          />
          <View className="absolute inset-0">
            <StoryOverlay imageIndex={currentStoryIndex} />
          </View>
        </View>
      )}

      {!isLoading && (
        <ShareSection
          onShare={handleShare}
          isLoading={isShareLoading}
          isMultipleStories={isMultipleStories}
          imageUris={parsedImageUris}
          currentIndex={currentStoryIndex}
          onImageSelect={handleImageSelect}
        />
      )}
    </View>
  );
}
