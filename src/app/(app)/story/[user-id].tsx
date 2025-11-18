import { Ionicons } from '@expo/vector-icons';
import { type BottomSheetModal } from '@gorhom/bottom-sheet';
import { useEventListener } from 'expo';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGetProfile } from '@/api';
import { queryClient } from '@/api/common';
import {
  useDeleteStory,
  useStoryFeed,
  useStoryViewers,
  useViewStory,
} from '@/api/story';
import type { StoryFeedTaggedUser } from '@/api/story/types';
import { HighlightModal, ViewersModal } from '@/components/storyView';
import {
  FocusAwareStatusBar,
  Image,
  Pressable,
  Text,
  View,
} from '@/components/ui';
import {
  deleteStory,
  dummyImage,
  shareStory,
  storyHighlight,
} from '@/lib/images';

const { width: _screenWidth, height: _screenHeight } = Dimensions.get('window');

type TaggedUserWithPosition = StoryFeedTaggedUser & {
  position?: {
    x: number;
    y: number;
  };
};

type Story = {
  id: string;
  type: 'image' | 'video';
  uri: string;
  duration: number;
  timestamp: string;
  views?: number;
  tagged_users?: TaggedUserWithPosition[];
};

type StoryUser = {
  id: string;
  name: string;
  avatar: string;
  isViewed: boolean;
  stories: Story[];
};

function useStoryViewTracking(
  currentStory: Story | undefined,
  currentUserId: string | undefined,
  isCurrentUserStory: boolean
) {
  const viewStoryMutation = useViewStory();
  const [viewedStoryIds, setViewedStoryIds] = useState<Set<string>>(new Set());

  // Call useViewStory when a story starts being viewed
  useEffect(() => {
    if (
      currentStory &&
      !isCurrentUserStory && // Only track views for other users' stories
      !viewedStoryIds.has(currentStory.id) // Only call if not already viewed
    ) {
      const storyId = parseInt(currentStory.id);
      if (!isNaN(storyId)) {
        // Delay the API call by 500ms to ensure smooth progress bar animation
        const timeoutId = setTimeout(() => {
          viewStoryMutation.mutate(
            { storyId },
            {
              onSuccess: () => {
                // Mark this story as viewed
                setViewedStoryIds(
                  (prev) => new Set([...prev, currentStory.id])
                );
                console.log(`Story ${storyId} viewed successfully`);
              },
              onError: (error) => {
                console.error('Failed to track story view:', error);
              },
            }
          );
        }, 500);

        // Cleanup timeout if component unmounts or story changes quickly
        return () => clearTimeout(timeoutId);
      }
    }
  }, [
    currentStory?.id,
    currentStory,
    isCurrentUserStory,
    viewedStoryIds,
    viewStoryMutation,
  ]);

  return { isLoading: viewStoryMutation.isPending };
}

function useStoryNavigation(userId: string) {
  const { data: storyFeed, isLoading, isError } = useStoryFeed();
  const [currentUserIndex, setCurrentUserIndex] = useState(0);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);

  // Transform API data to the format expected by the component
  const [transformedStoryData, setTransformedStoryData] = useState<StoryUser[]>(
    []
  );

  // Update transformed data when API data changes
  useEffect(() => {
    if (!storyFeed?.results?.data) {
      setTransformedStoryData([]);
      return;
    }

    const transformed = storyFeed.results.data.map((user) => ({
      id: user.user_id.toString(),
      name: user.name,
      avatar: user.profile_image,
      isViewed: user.stories.every((story) => story.is_seen),
      stories: user.stories.map((story) => ({
        id: story.id.toString(),
        type: story.media_type,
        uri: story.media,
        duration:
          story.media_type === 'video'
            ? story.video_duration
              ? story.video_duration * 1000
              : 8000 // Convert seconds to milliseconds, fallback to 8000ms
            : 5000, // Default duration for images
        timestamp: new Date(story.created_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        views: Math.floor(Math.random() * 50) + 1, // Placeholder for views
        tagged_users: story.tagged_users || [],
      })),
    }));

    setTransformedStoryData(transformed);
  }, [storyFeed]);

  useEffect(() => {
    const userIndex = transformedStoryData.findIndex(
      (user) => user.id === userId
    );
    if (userIndex !== -1) {
      setCurrentUserIndex(userIndex);
    }
  }, [userId, transformedStoryData]);

  const currentUser = transformedStoryData[currentUserIndex];
  const currentStory = currentUser?.stories[currentStoryIndex];

  const handleNext = useCallback(() => {
    if (currentStoryIndex < currentUser.stories.length - 1) {
      setCurrentStoryIndex((prev) => prev + 1);
    } else if (currentUserIndex < transformedStoryData.length - 1) {
      setCurrentUserIndex((prev) => prev + 1);
      setCurrentStoryIndex(0);
    } else {
      router.back();
    }
  }, [
    currentStoryIndex,
    currentUser,
    currentUserIndex,
    transformedStoryData.length,
  ]);

  const handlePrevious = useCallback(() => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex((prev) => prev - 1);
    } else if (currentUserIndex > 0) {
      const previousUserIndex = currentUserIndex - 1;
      setCurrentUserIndex(previousUserIndex);
      setCurrentStoryIndex(
        transformedStoryData[previousUserIndex].stories.length - 1
      );
    }
  }, [currentStoryIndex, currentUserIndex, transformedStoryData]);

  // Function to remove a story from the local state
  const removeStoryFromState = useCallback((storyId: string) => {
    setTransformedStoryData((prevData) => {
      const newData = prevData.map((user) => ({
        ...user,
        stories: user.stories.filter((story) => story.id !== storyId),
      }));

      // Remove users that have no stories left
      const filteredData = newData.filter((user) => user.stories.length > 0);

      // If no users have stories left, navigate back to home
      if (filteredData.length === 0) {
        router.back();
      }

      return filteredData;
    });
  }, []);

  return {
    currentUser,
    currentStory,
    currentStoryIndex,
    handleNext,
    handlePrevious,
    removeStoryFromState,
    isLoading,
    isError,
  };
}

function useStoryProgress(
  currentStory: Story | undefined,
  onNext: () => void,
  options: { isVideoReady?: boolean; shouldPause?: boolean } = {}
) {
  const { isVideoReady = true, shouldPause = false } = options;
  const [progress] = useState(new Animated.Value(0));
  const [paused, setPaused] = useState(false);
  const progressRef = useRef<Animated.CompositeAnimation | null>(null);
  const pausedValueRef = useRef(0);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);

  const startProgress = useCallback(() => {
    if (!currentStory || paused || shouldPause) {
      return;
    }

    // Always wait for video to be ready for video content
    if (currentStory.type === 'video' && !isVideoReady) {
      return;
    }

    const startValue = pausedValueRef.current;
    const remainingDuration = currentStory.duration * (1 - startValue);

    startTimeRef.current = Date.now();

    // Ensure progress is set to the exact start value before animation
    progress.setValue(startValue);

    progressRef.current = Animated.timing(progress, {
      toValue: 1,
      duration: remainingDuration,
      useNativeDriver: false,
    });

    progressRef.current.start(({ finished }) => {
      if (finished && !paused) {
        onNext();
      }
    });
  }, [currentStory, paused, progress, onNext, isVideoReady, shouldPause]);

  const pauseProgress = useCallback(() => {
    if (progressRef.current) {
      // Stop the animation immediately
      progressRef.current.stop();

      // Get the current animated value directly from the progress
      const currentValue = (progress as any)._value;

      // Use the current animated value as the paused value
      pausedValueRef.current = Math.min(currentValue, 1);

      // Set the progress to the exact current value to prevent any jumps
      progress.setValue(pausedValueRef.current);

      pausedTimeRef.current = Date.now();
    }
    setPaused(true);
  }, [progress]);

  const resumeProgress = useCallback(() => {
    setPaused(false);
    // startProgress will be called by the effect when paused changes
  }, []);

  // Effect to handle pause/resume and video readiness
  useEffect(() => {
    if (paused || shouldPause) {
      progressRef.current?.stop();
    } else if (currentStory) {
      // Only start progress if it's an image OR if it's a video that's ready
      if (currentStory.type === 'image' || isVideoReady) {
        startProgress();
      }
    }
  }, [paused, startProgress, currentStory, isVideoReady, shouldPause]);

  // Effect to handle story changes (reset pause state and progress)
  useEffect(() => {
    pausedValueRef.current = 0;
    setPaused(false);
    progress.setValue(0); // Reset progress value to 0

    // Stop any existing animation
    if (progressRef.current) {
      progressRef.current.stop();
    }

    // Only start if it's an image or video is ready
    if (currentStory) {
      if (
        currentStory.type === 'image' ||
        (currentStory.type === 'video' && isVideoReady)
      ) {
        startProgress();
      }
    }

    return () => {
      progressRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStory?.id, isVideoReady]);

  return { progress, paused, pauseProgress, resumeProgress };
}

function useVideoState(currentStory: Story | undefined, videoPlayer: any) {
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [hasBeenReady, setHasBeenReady] = useState(false);

  // Listen to video status changes using useEventListener
  useEventListener(videoPlayer, 'statusChange', (payload) => {
    if (currentStory?.type === 'video') {
      console.log('Video status changed:', payload.status); // Debug log

      if (payload.status === 'readyToPlay') {
        setIsVideoReady(true);
        setHasBeenReady(true);
        setIsTransitioning(false);
      } else if (payload.status === 'loading') {
        // Only show loading if we're not in a quick transition and video hasn't been ready yet
        if (!isTransitioning && !hasBeenReady) {
          setIsVideoReady(false);
        }
      } else if (payload.status === 'idle') {
        // Don't reset ready state when video ends - only when story changes
        // Video going to idle after playing is normal end behavior
        // We only want to reset when actually switching to a new video
      }
    }
  });

  // For images, set ready immediately
  useEffect(() => {
    if (currentStory?.type === 'image') {
      setIsVideoReady(true);
      setHasBeenReady(true);
      setIsTransitioning(false);
    }
  }, [currentStory?.type]);

  // Reset video ready state when story changes
  useEffect(() => {
    if (currentStory?.type === 'video') {
      setIsTransitioning(true);
      setHasBeenReady(false);
      setIsVideoReady(false);

      // Set a brief delay to prevent flashing loader during quick transitions
      const timer = setTimeout(() => {
        setIsTransitioning(false);
      }, 100);

      return () => clearTimeout(timer);
    } else if (currentStory?.type === 'image') {
      setIsVideoReady(true);
      setHasBeenReady(true);
      setIsTransitioning(false);
    }
  }, [currentStory?.id, currentStory?.type]);

  return { isVideoReady, isTransitioning };
}

function useVideoPlayback(
  currentStory: Story | undefined,
  videoPlayer: any,
  options: { paused: boolean; showOptions: boolean }
) {
  const { paused, showOptions } = options;
  // Handle video pause/play based on progress state and options menu visibility
  useEffect(() => {
    if (currentStory?.type === 'video' && videoPlayer) {
      if (paused || showOptions) {
        videoPlayer.pause();
      } else {
        // Simply resume playback without restarting
        videoPlayer.play();
      }
    }
  }, [paused, videoPlayer, currentStory?.type, showOptions]);

  // Start video when it's ready and not paused
  useEffect(() => {
    if (
      currentStory?.type === 'video' &&
      videoPlayer &&
      !paused &&
      !showOptions
    ) {
      videoPlayer.play();
    }
  }, [currentStory?.id, videoPlayer, paused, showOptions, currentStory?.type]);
}

type ProgressBarProps = {
  stories: Story[];
  currentIndex: number;
  progress: Animated.Value;
  insets: any;
};

function ProgressBar({
  stories,
  currentIndex,
  progress,
  insets,
}: ProgressBarProps) {
  return (
    <View
      className="absolute inset-x-2 z-10 flex-row gap-1"
      style={{ top: insets.top + 10 }}
    >
      {stories.map((_, index) => (
        <View
          key={index}
          className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
        >
          <Animated.View
            className="h-full rounded-full bg-white"
            style={{
              width:
                index === currentIndex
                  ? progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                      extrapolate: 'clamp',
                    })
                  : index < currentIndex
                    ? '100%'
                    : '0%',
            }}
          />
        </View>
      ))}
    </View>
  );
}

type StoryHeaderProps = {
  user: StoryUser;
  currentStory: Story;
  insets: any;
  onMenuPress: () => void;
  showOptions: boolean;
  onDeleteStory: () => void;
  onShareStory: () => void;
  onHighlightStory: () => void;
  isCurrentUserStory: boolean;
};

function StoryHeader({
  user,
  currentStory,
  insets,
  onMenuPress,
  showOptions,
  onDeleteStory,
  onShareStory,
  onHighlightStory,
  isCurrentUserStory,
}: StoryHeaderProps) {
  return (
    <View
      className="absolute inset-x-4 z-10 flex-row items-center justify-between"
      style={{ top: insets.top + 30 }}
    >
      <View className="flex-1 flex-row items-center">
        <Image
          source={user.avatar ? { uri: user.avatar } : dummyImage}
          className="size-14 rounded-full"
          contentFit="cover"
        />
        <Text className="ml-2 font-metropolis-medium text-base text-white">
          {user.name}
        </Text>
        <Text className="ml-2 font-metropolis-medium text-sm text-white">
          {currentStory.timestamp}
        </Text>
      </View>

      {isCurrentUserStory && (
        <View className="relative">
          <Pressable
            onPress={onMenuPress}
            className="size-10 items-center justify-center rounded-full bg-black/30"
          >
            {showOptions ? (
              <Ionicons name="close" size={24} color="white" />
            ) : (
              <Ionicons name="ellipsis-horizontal" size={24} color="white" />
            )}
          </Pressable>

          {showOptions && (
            <View className="absolute right-0 top-12 w-40 rounded-xl bg-background p-2">
              {/* Delete Option - Only show for current user's stories */}
              <Pressable
                className="flex-row items-center rounded-lg bg-white/10 p-3"
                onPress={onDeleteStory}
              >
                <Image
                  source={deleteStory}
                  contentFit="contain"
                  className="size-7"
                />
                <Text className="ml-2 font-metropolis-medium text-sm text-white">
                  Delete
                </Text>
              </Pressable>

              {/* Share Option */}
              <Pressable
                className="mt-2 flex-row items-center rounded-lg bg-white/10 p-3"
                onPress={onShareStory}
              >
                <Image
                  source={shareStory}
                  contentFit="contain"
                  className="size-7"
                />
                <Text className="ml-2 font-metropolis-medium text-sm text-white">
                  Share
                </Text>
              </Pressable>

              {/* Highlight Option */}
              <Pressable
                className="mt-2 flex-row items-center rounded-lg bg-white/10 p-3"
                onPress={onHighlightStory}
              >
                <Image
                  source={storyHighlight}
                  contentFit="contain"
                  className="size-7"
                />
                <Text className="ml-2 font-metropolis-medium text-sm text-white">
                  Highlight
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

type StoryContentProps = {
  story: Story;
  videoPlayer: any;
  onNext: () => void;
  onPrevious: () => void;
  onPause: () => void;
  onResume: () => void;
};

function StoryContent({
  story,
  videoPlayer,
  onNext,
  onPrevious,
  onPause,
  onResume,
}: StoryContentProps) {
  const [isLongPressing, setIsLongPressing] = useState(false);

  const handleLongPressStart = useCallback(() => {
    setIsLongPressing(true);
    onPause();
  }, [onPause]);

  const handlePressOut = useCallback(() => {
    if (isLongPressing) {
      setIsLongPressing(false);
      onResume();
    }
  }, [isLongPressing, onResume]);

  const handleLeftPress = useCallback(() => {
    if (!isLongPressing) {
      onPrevious();
    }
  }, [isLongPressing, onPrevious]);

  const handleRightPress = useCallback(() => {
    if (!isLongPressing) {
      onNext();
    }
  }, [isLongPressing, onNext]);

  return (
    <View className="flex-1">
      {story.type === 'image' ? (
        <Image
          source={{ uri: story.uri }}
          className="flex-1"
          contentFit="cover"
        />
      ) : (
        <VideoView
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '100%',
          }}
          className="flex-1"
          player={videoPlayer}
          allowsFullscreen={false}
          nativeControls={false}
          allowsPictureInPicture={false}
          contentFit="cover"
        />
      )}

      {/* Touch areas for navigation and pause/play */}
      <View className="absolute inset-0 flex-row">
        <Pressable
          className="flex-1"
          onPress={handleLeftPress}
          onLongPress={handleLongPressStart}
          onPressOut={handlePressOut}
          delayLongPress={300}
        />
        <Pressable
          className="flex-1"
          onPress={handleRightPress}
          onLongPress={handleLongPressStart}
          onPressOut={handlePressOut}
          delayLongPress={300}
        />
      </View>
    </View>
  );
}

type StoryTaggedUsersProps = {
  taggedUsers: TaggedUserWithPosition[];
};

function StoryTaggedUsers({ taggedUsers }: StoryTaggedUsersProps) {
  if (!taggedUsers || taggedUsers.length === 0) {
    return null;
  }

  return (
    <>
      {taggedUsers.map((user, index) => {
        // Use position if available, otherwise use default positions
        const position = user.position || {
          x: 50 + ((index * 80) % 200),
          y: 150 + ((index * 60) % 300),
        };

        return (
          <View
            key={user.user_id}
            className="absolute z-10 flex-row items-center rounded-lg bg-black/40 px-3 py-1"
            style={{
              left: position.x,
              top: position.y,
            }}
          >
            <Text className="font-metropolis-medium text-sm text-white">
              @{user.username || `user${user.user_id}`}
            </Text>
          </View>
        );
      })}
    </>
  );
}

type ViewerUser = {
  id: string | number;
  name: string;
  avatar: string;
  username?: string;
};

type StoryActionsProps = {
  story: Story;
  onViewersPress: () => void;
  isCurrentUserStory: boolean;
  viewers: ViewerUser[];
  isLoadingViewers: boolean;
  viewersError: Error | null;
  totalViews: number;
};

function StoryActions({
  story: _story,
  onViewersPress,
  isCurrentUserStory,
  viewers,
  isLoadingViewers: _isLoadingViewers,
  viewersError: _viewersError,
  totalViews,
}: StoryActionsProps) {
  // Show only first 3 viewers, or all if less than 3
  const displayedViewers = viewers.slice(0, 3);
  const hasMoreViewers = viewers.length > 3;

  // Only show views count for current user's stories
  if (!isCurrentUserStory || totalViews === 0) {
    return null;
  }

  return (
    <View className="absolute inset-x-4 bottom-0 pb-8">
      <View className="flex-row items-center justify-between">
        <Pressable onPress={onViewersPress} className="flex-row items-center">
          <View className="flex-row">
            {displayedViewers.map((viewer, index) => (
              <Image
                key={viewer.id}
                source={viewer.avatar ? { uri: viewer.avatar } : dummyImage}
                className="size-12 rounded-full border-2 border-black"
                style={{ marginLeft: index > 0 ? -22 : 0 }}
                contentFit="cover"
              />
            ))}
            {hasMoreViewers && (
              <View
                className="size-12 items-center justify-center rounded-full border-2 border-black bg-black/50"
                style={{ marginLeft: -22 }}
              >
                <Text className="font-metropolis-bold text-xs text-white">
                  +{viewers.length - 3}
                </Text>
              </View>
            )}
          </View>
          <Text className="ml-2 font-metropolis-medium text-sm text-white">
            {totalViews} {totalViews === 1 ? 'view' : 'views'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

type StoryLoadingProps = {
  isVisible: boolean;
  storyType: 'image' | 'video';
};

function StoryLoading({ isVisible, storyType }: StoryLoadingProps) {
  // Only show loading for videos, not images
  if (!isVisible || storyType !== 'video') return null;

  return (
    <View className="absolute inset-0 z-20 items-center justify-center bg-black/30">
      <View className="items-center">
        <ActivityIndicator size="large" color="white" />
        <Text className="mt-2 font-metropolis-medium text-sm text-white">
          Loading...
        </Text>
      </View>
    </View>
  );
}

function useHighlightModal(
  pauseProgress: () => void,
  resumeProgress: () => void
) {
  const highlightBottomSheetRef = useRef<BottomSheetModal>(null);

  const handleHighlightPress = useCallback(() => {
    // Pause the story when opening the bottom sheet
    pauseProgress();
    highlightBottomSheetRef.current?.present();
  }, [pauseProgress]);

  // Handle when the bottom sheet is dismissed
  const handleSheetDismiss = useCallback(() => {
    resumeProgress();
  }, [resumeProgress]);

  return {
    highlightBottomSheetRef,
    handleHighlightPress,
    handleSheetDismiss,
  };
}

function useStoryActions({
  currentStory,
  currentUser,
  currentStoryIndex,
  handleNext,
  onHighlightPress,
  pauseProgress,
  resumeProgress,
  removeStoryFromState,
}: {
  currentStory: Story | undefined;
  currentUser: StoryUser | undefined;
  currentStoryIndex: number;
  handleNext: () => void;
  onHighlightPress: () => void;
  pauseProgress: () => void;
  resumeProgress: () => void;
  removeStoryFromState: (storyId: string) => void;
}) {
  const [showOptions, setShowOptions] = useState(false);
  const deleteStoryMutation = useDeleteStory();

  const handleMenuPress = useCallback(() => {
    if (!showOptions) {
      // Opening menu - pause the story
      pauseProgress();
      setShowOptions(true);
    } else {
      // Closing menu - resume the story
      setShowOptions(false);
      resumeProgress();
    }
  }, [showOptions, pauseProgress, resumeProgress]);

  const handleDeleteStory = useCallback(() => {
    if (!currentStory || !currentUser) return;

    deleteStoryMutation.mutate(
      { storyId: parseInt(currentStory.id) },
      {
        onSuccess: () => {
          setShowOptions(false);

          // Check conditions BEFORE removing the story
          const isLastStory = currentUser.stories.length === 1;
          const isLastInCurrentUser =
            currentStoryIndex === currentUser.stories.length - 1;

          // Remove the story from local state
          removeStoryFromState(currentStory.id);

          // Invalidate the query cache to sync with server immediately
          queryClient.invalidateQueries({ queryKey: ['story', 'feed'] });
          // Also invalidate profile query to update has_active_stories field
          queryClient.invalidateQueries({
            queryKey: ['profile', 'my-profile'],
          });

          if (isLastStory) {
            // If this was the only story for this user, navigate back
            router.back();
          } else if (isLastInCurrentUser) {
            // If this was the last story but not the only one,
            // we need to move to the previous story since the current index
            // will be out of bounds after deletion
            handleNext(); // This will handle navigation properly
          } else {
            // If there are more stories after this one,
            // the next story will automatically be shown at the same index
            resumeProgress();
          }
        },
        onError: (error) => {
          console.log('Delete story error:', error);
          setShowOptions(false);
          resumeProgress(); // Resume on error too
        },
      }
    );
  }, [
    currentStory,
    currentUser,
    currentStoryIndex,
    deleteStoryMutation,
    removeStoryFromState,
    resumeProgress,
    handleNext,
  ]);

  const handleShareStory = useCallback(async () => {
    if (!currentStory) return;

    try {
      await Share.share({
        message: 'Check out this story!',
        url: currentStory.uri,
      });
    } catch (error) {
      console.error('Share error:', error);
    } finally {
      setShowOptions(false);
      resumeProgress();
    }
  }, [currentStory, resumeProgress]);

  const handleHighlightStory = useCallback(() => {
    setShowOptions(false);
    // Don't resume here since onHighlightPress will handle pausing
    onHighlightPress();
  }, [onHighlightPress]);

  // Close options menu when story changes and resume
  useEffect(() => {
    if (showOptions) {
      setShowOptions(false);
      resumeProgress();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStory?.id, resumeProgress]);

  return {
    showOptions,
    handleMenuPress,
    handleDeleteStory,
    handleShareStory,
    handleHighlightStory,
  };
}

function useViewersModal(
  pauseProgress: () => void,
  resumeProgress: () => void,
  currentStoryId: string | undefined
) {
  const viewersBottomSheetRef = useRef<BottomSheetModal>(null);

  // Fetch viewers data from API
  const {
    data: viewersData,
    isLoading: isLoadingViewers,
    error: viewersError,
  } = useStoryViewers({
    variables: currentStoryId
      ? { storyId: parseInt(currentStoryId) }
      : undefined,
    enabled: !!currentStoryId && !isNaN(parseInt(currentStoryId || '')),
  });

  // Transform API data to match ViewersModal expected format
  const viewers = viewersData?.success
    ? viewersData.data.viewers.map((viewer) => ({
        id: viewer.viewer_id,
        name: viewer.name,
        avatar: viewer.profile_image,
        username: viewer.username,
      }))
    : [];

  const totalViews = viewersData?.success ? viewersData.data.total_views : 0;

  const handleViewersPress = useCallback(() => {
    // Pause the story when opening the bottom sheet
    pauseProgress();
    viewersBottomSheetRef.current?.present();
  }, [pauseProgress]);

  // Handle when the bottom sheet is dismissed
  const handleSheetDismiss = useCallback(() => {
    resumeProgress();
  }, [resumeProgress]);

  return {
    viewersBottomSheetRef,
    viewers,
    isLoadingViewers,
    viewersError,
    totalViews,
    handleViewersPress,
    handleSheetDismiss,
  };
}

// Extract StoryScreenContent to reduce the number of lines in StoryScreen
function StoryScreenContent({
  currentUser,
  currentStory,
  currentStoryIndex,
  progress,
  insets,
  showOptions,
  handleMenuPress,
  handleDeleteStory,
  handleShareStory,
  handleHighlightStory,
  handleNext,
  handlePrevious,
  pauseProgress,
  resumeProgress,
  videoPlayer,
  isVideoReady,
  handleViewersPress,
  isCurrentUserStory,
  viewers,
  isLoadingViewers,
  viewersError,
  totalViews: _totalViews,
}: {
  currentUser: StoryUser;
  currentStory: Story;
  currentStoryIndex: number;
  progress: Animated.Value;
  insets: any;
  showOptions: boolean;
  handleMenuPress: () => void;
  handleDeleteStory: () => void;
  handleShareStory: () => void;
  handleHighlightStory: () => void;
  handleNext: () => void;
  handlePrevious: () => void;
  pauseProgress: () => void;
  resumeProgress: () => void;
  videoPlayer: any;
  isVideoReady: boolean;
  handleViewersPress: () => void;
  isCurrentUserStory: boolean;
  viewers: ViewerUser[];
  isLoadingViewers: boolean;
  viewersError: Error | null;
  totalViews: number;
}) {
  return (
    <>
      <ProgressBar
        stories={currentUser.stories}
        currentIndex={currentStoryIndex}
        progress={progress}
        insets={insets}
      />

      <StoryHeader
        user={currentUser}
        currentStory={currentStory}
        insets={insets}
        onMenuPress={handleMenuPress}
        showOptions={showOptions}
        onDeleteStory={handleDeleteStory}
        onShareStory={handleShareStory}
        onHighlightStory={handleHighlightStory}
        isCurrentUserStory={isCurrentUserStory}
      />

      <StoryContent
        story={currentStory}
        videoPlayer={videoPlayer}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onPause={pauseProgress}
        onResume={resumeProgress}
      />

      <StoryTaggedUsers taggedUsers={currentStory.tagged_users || []} />

      <StoryActions
        story={currentStory}
        onViewersPress={handleViewersPress}
        isCurrentUserStory={isCurrentUserStory}
        viewers={viewers}
        isLoadingViewers={isLoadingViewers}
        viewersError={viewersError}
        totalViews={_totalViews}
      />

      <StoryLoading isVisible={!isVideoReady} storyType={currentStory.type} />
    </>
  );
}

export default function StoryScreen() {
  const { 'user-id': userId } = useLocalSearchParams<{ 'user-id': string }>();
  const insets = useSafeAreaInsets();

  // Get current user profile to determine if viewing own story
  const { data: currentUserProfile } = useGetProfile();
  const currentUserId = currentUserProfile?.data?.data?.id?.toString();

  const {
    currentUser,
    currentStory,
    currentStoryIndex,
    handleNext,
    handlePrevious,
    removeStoryFromState,
    isLoading,
    isError,
  } = useStoryNavigation(userId || '');

  const isCurrentUserStory = currentUserId === currentUser?.id;

  const videoPlayer = useVideoPlayer(
    currentStory?.type === 'video' ? currentStory.uri : '',
    (player) => {
      player.loop = false;
    }
  );

  // Manage video state first
  const { isVideoReady } = useVideoState(currentStory, videoPlayer);

  // Handle highlight bottom sheet and other modals
  const [tempShowOptions, setTempShowOptions] = useState(false); // Temporary state for initialization

  // Then get the progress state with proper video readiness
  const { progress, paused, pauseProgress, resumeProgress } = useStoryProgress(
    currentStory,
    handleNext,
    { isVideoReady, shouldPause: tempShowOptions }
  );

  // Handle viewers bottom sheet
  const {
    viewersBottomSheetRef,
    viewers,
    isLoadingViewers,
    viewersError,
    totalViews: _totalViews,
    handleViewersPress,
    handleSheetDismiss: handleViewersSheetDismiss,
  } = useViewersModal(pauseProgress, resumeProgress, currentStory?.id);

  // Handle highlight bottom sheet
  const {
    highlightBottomSheetRef,
    handleHighlightPress,
    handleSheetDismiss: handleHighlightSheetDismiss,
  } = useHighlightModal(pauseProgress, resumeProgress);

  const {
    showOptions,
    handleMenuPress,
    handleDeleteStory,
    handleShareStory,
    handleHighlightStory,
  } = useStoryActions({
    currentStory,
    currentUser,
    currentStoryIndex,
    handleNext,
    onHighlightPress: handleHighlightPress,
    pauseProgress,
    resumeProgress,
    removeStoryFromState,
  });

  // Update tempShowOptions when the real showOptions changes
  useEffect(() => {
    setTempShowOptions(showOptions);
  }, [showOptions]);

  // Handle video playback state
  useVideoPlayback(currentStory, videoPlayer, { paused, showOptions });

  // Track story views
  useStoryViewTracking(currentStory, currentUserId, isCurrentUserStory);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text className="text-white">Loading stories...</Text>
      </View>
    );
  }

  if (isError || !currentUser || !currentStory) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text className="text-white">
          {isError ? 'Failed to load stories' : 'No stories found'}
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="mt-4 rounded-lg bg-blue-500 px-4 py-2"
        >
          <Text className="text-white">Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FocusAwareStatusBar />

      <StoryScreenContent
        currentUser={currentUser}
        currentStory={currentStory}
        currentStoryIndex={currentStoryIndex}
        progress={progress}
        insets={insets}
        showOptions={showOptions}
        handleMenuPress={handleMenuPress}
        handleDeleteStory={handleDeleteStory}
        handleShareStory={handleShareStory}
        handleHighlightStory={handleHighlightStory}
        handleNext={handleNext}
        handlePrevious={handlePrevious}
        pauseProgress={pauseProgress}
        resumeProgress={resumeProgress}
        videoPlayer={videoPlayer}
        isVideoReady={isVideoReady}
        handleViewersPress={handleViewersPress}
        isCurrentUserStory={isCurrentUserStory}
        viewers={viewers}
        isLoadingViewers={isLoadingViewers}
        viewersError={viewersError}
        totalViews={_totalViews}
      />

      {/* Viewers Modal */}
      <ViewersModal
        ref={viewersBottomSheetRef}
        viewers={viewers}
        onDismiss={handleViewersSheetDismiss}
        isLoading={isLoadingViewers}
        error={viewersError}
      />

      {/* Highlight Modal */}
      <HighlightModal
        ref={highlightBottomSheetRef}
        onDismiss={handleHighlightSheetDismiss}
        storyId={parseInt(currentStory.id)}
      />
    </View>
  );
}
