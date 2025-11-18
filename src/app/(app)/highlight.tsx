import { useEventListener } from 'expo';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGetParticularUserProfile, useGetProfile } from '@/api/profile';
import type { StoryInHighlight } from '@/api/profile/types';
import { FocusAwareStatusBar, Image, Text, View } from '@/components/ui';

// Custom hook for video state management
function useVideoState(
  isVideo: boolean,
  mediaUrl: string,
  currentStory: StoryInHighlight | undefined
) {
  const videoPlayer = useVideoPlayer(isVideo ? mediaUrl : '', (player) => {
    player.loop = false;
  });

  const [isVideoReady, setIsVideoReady] = useState(!isVideo);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [hasBeenReady, setHasBeenReady] = useState(!isVideo);

  useEventListener(videoPlayer, 'statusChange', (payload) => {
    if (isVideo) {
      if (payload.status === 'readyToPlay') {
        setIsVideoReady(true);
        setHasBeenReady(true);
        setIsTransitioning(false);
      } else if (payload.status === 'loading') {
        if (!isTransitioning && !hasBeenReady) {
          setIsVideoReady(false);
        }
      }
    }
  });

  useEffect(() => {
    if (isVideo) {
      setIsTransitioning(true);
      setHasBeenReady(false);
      setIsVideoReady(false);
      const timer = setTimeout(() => setIsTransitioning(false), 100);
      return () => clearTimeout(timer);
    } else {
      setIsVideoReady(true);
      setHasBeenReady(true);
      setIsTransitioning(false);
    }
  }, [currentStory?.id, isVideo]);

  return { videoPlayer, isVideoReady };
}

// Custom hook for highlight navigation
function useHighlightNavigation(highlight: any) {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);

  const handleNext = useCallback(() => {
    if (
      highlight?.stories &&
      currentStoryIndex < highlight.stories.length - 1
    ) {
      setCurrentStoryIndex((prev) => prev + 1);
    } else {
      router.back();
    }
  }, [currentStoryIndex, highlight]);

  const handlePrevious = useCallback(() => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex((prev) => prev - 1);
    } else {
      router.back();
    }
  }, [currentStoryIndex]);

  return {
    currentStoryIndex,
    setCurrentStoryIndex,
    handleNext,
    handlePrevious,
  };
}

// Custom hook for highlight progress
function useHighlightProgress(
  currentStory: StoryInHighlight | undefined,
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
    if (currentStory.media_type === 'video' && !isVideoReady) {
      return;
    }

    const startValue = pausedValueRef.current;
    const remainingDuration = 5000 * (1 - startValue); // 5 seconds for images, adjust for videos if needed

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
  }, []);

  useEffect(() => {
    if (paused) {
      progressRef.current?.stop();
    } else if (
      currentStory &&
      (currentStory.media_type !== 'video' || isVideoReady)
    ) {
      startProgress();
    }
  }, [paused, startProgress, currentStory, isVideoReady]);

  useEffect(() => {
    pausedValueRef.current = 0;
    setPaused(false);
    progress.setValue(0);
    if (progressRef.current) progressRef.current.stop();
    if (currentStory && (currentStory.media_type !== 'video' || isVideoReady)) {
      startProgress();
    }
    return () => progressRef.current?.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStory?.id, isVideoReady]);

  return { progress, paused, pauseProgress, resumeProgress };
}

// Highlight Content Component
type HighlightContentProps = {
  story: StoryInHighlight;
  videoPlayer: any;
  onNext: () => void;
  onPrevious: () => void;
  onPause: () => void;
  onResume: () => void;
};

function HighlightContent({
  story,
  videoPlayer,
  onNext,
  onPrevious,
  onPause,
  onResume,
}: HighlightContentProps) {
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

  const isVideo = Boolean(
    story?.media_type === 'video' ||
    story?.media?.toLowerCase().includes('.mp4') ||
    story?.media?.toLowerCase().includes('video')
  );

  return (
    <View className="flex-1">
      {isVideo ? (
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
      ) : (
        <Image
          source={{ uri: story.media }}
          className="flex-1"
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

export default function HighlightScreen() {
  const { highlightId, userId } = useLocalSearchParams<{
    highlightId: string;
    userId: string;
  }>();
  const insets = useSafeAreaInsets();

  // Use the appropriate API based on whether userId is provided
  const { data: currentUserProfileData, isLoading: isLoadingCurrentUser } =
    useGetProfile();
  const {
    data: particularUserProfileData,
    isLoading: isLoadingParticularUser,
  } = useGetParticularUserProfile({
    variables: userId ? { userId: parseInt(userId) } : undefined,
    enabled: !!userId,
  });

  const isLoading = userId ? isLoadingParticularUser : isLoadingCurrentUser;
  const profile = userId
    ? particularUserProfileData?.data?.data
    : currentUserProfileData?.data?.data;

  // Find highlight by ID
  const highlight = profile?.highlights?.find(
    (h) => h.id === parseInt(highlightId || '0', 10)
  );

  const { currentStoryIndex, handleNext, handlePrevious } =
    useHighlightNavigation(highlight);

  // Get the current story from the highlight's stories array
  const currentStory: StoryInHighlight | undefined =
    highlight?.stories?.[currentStoryIndex];

  const isVideo = Boolean(
    currentStory?.media_type === 'video' ||
    currentStory?.media?.toLowerCase().includes('.mp4') ||
    currentStory?.media?.toLowerCase().includes('video')
  );
  const mediaUrl = currentStory?.media || '';

  const { videoPlayer, isVideoReady } = useVideoState(
    isVideo,
    mediaUrl,
    currentStory
  );
  const { progress, paused, pauseProgress, resumeProgress } =
    useHighlightProgress(currentStory, handleNext, { isVideoReady });

  // Handle video playback state
  useEffect(() => {
    if (isVideo && videoPlayer) {
      if (paused) {
        videoPlayer.pause();
      } else {
        videoPlayer.play();
      }
    }
  }, [paused, videoPlayer, isVideo]);

  // Show loading state while fetching profile data
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <FocusAwareStatusBar />
        <Text className="text-white">Loading highlight...</Text>
      </View>
    );
  }

  if (!highlight || !currentStory) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <FocusAwareStatusBar />
        <Text className="text-white">Highlight not found</Text>
        <Text className="mt-2 px-4 text-center text-white/70">
          {!profile
            ? 'Profile not loaded'
            : !profile.highlights?.length
              ? 'No highlights found'
              : `Looking for highlight ID: ${highlightId}`}
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text className="mt-4 text-blue-400">Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <FocusAwareStatusBar />

      {/* Progress Bars for multiple stories */}
      <View
        className="absolute inset-x-2 z-10 flex-row gap-1"
        style={{ top: insets.top + 10 }}
      >
        {highlight.stories.map((_, index) => (
          <View
            key={index}
            className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
          >
            {index === currentStoryIndex && (
              <Animated.View
                className="h-full rounded-full bg-white"
                style={{
                  width: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                    extrapolate: 'clamp',
                  }),
                }}
              />
            )}
            {index < currentStoryIndex && (
              <View className="size-full rounded-full bg-white" />
            )}
          </View>
        ))}
      </View>

      {/* Header with user info and close button */}
      <View
        className="absolute inset-x-4 z-10 flex-row items-center justify-between"
        style={{ top: insets.top + 30 }}
      >
        <View className="flex-1 flex-row items-center">
          <Image
            source={{ uri: profile?.profile_image || '' }}
            className="size-14 rounded-full"
            contentFit="cover"
          />
          <Text className="ml-2 font-metropolis-medium text-base text-white">
            {profile?.name || 'User'}
          </Text>
        </View>

        <Pressable
          onPress={() => router.back()}
          className="size-10 items-center justify-center rounded-full bg-black/30"
        >
          <Text className="text-2xl text-white">×</Text>
        </Pressable>
      </View>

      {/* Main highlight content */}
      <HighlightContent
        story={currentStory}
        videoPlayer={videoPlayer}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onPause={pauseProgress}
        onResume={resumeProgress}
      />

      {/* Video loading indicator */}
      {isVideo && !isVideoReady && (
        <View className="absolute inset-0 z-20 items-center justify-center bg-black/30">
          <View className="items-center">
            <ActivityIndicator size="large" color="white" />
            <Text className="mt-2 font-metropolis-medium text-sm text-white">
              Loading...
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
