import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Share,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLikeUnlikePost } from '@/api/posts';
import { useGetCurrentUserPosts, useGetProfile } from '@/api/profile';
import type { CurrentUserPost } from '@/api/profile/types';
import { CommentsModal } from '@/components/home/comments-modal';
import { OptionsModal } from '@/components/home/options-modal';
import {
  colors,
  FocusAwareStatusBar,
  Image,
  Text,
  useModal,
} from '@/components/ui';
import { dummyImage } from '@/lib/images';
import { formatDate } from '@/lib/utils';

const { height: SCREEN_HEIGHT } = Dimensions.get('screen');

type VideoItemProps = {
  video: CurrentUserPost;
  onLikePress: (videoId: number) => void;
  currentUserId?: number;
  itemHeight: number;
  isVisible: boolean;
  isNext: boolean;
};

function VideoItem({
  video,
  onLikePress,
  currentUserId,
  itemHeight,
  isVisible,
  isNext,
}: VideoItemProps) {
  const { ref: commentsModalRef, present: presentCommentsModal } = useModal();
  const { ref: optionsModalRef, present: presentOptionsModal } = useModal();
  const insets = useSafeAreaInsets();

  // Get the first video media item
  const videoMedia = video.media.find((media) => media.media_type === 'video');

  console.log('VideoItem Debug:', {
    videoId: video.id,
    hasVideoMedia: !!videoMedia,
    videoFile: videoMedia?.file,
    isVisible,
    isNext,
    itemHeight,
  });

  const videoPlayer = useVideoPlayer(videoMedia?.file || '', (player) => {
    player.loop = true;
    player.muted = !isVisible; // Mute when not visible
  });

  // Control video playback based on visibility
  useEffect(() => {
    if (videoPlayer) {
      if (isVisible) {
        videoPlayer.play();
      } else {
        videoPlayer.pause();
      }
    }
  }, [isVisible, videoPlayer]);

  const handleLikePress = () => onLikePress(video.id);

  const handleSharePress = () =>
    Share.share({ message: `Check out this video: ${video.caption}` });

  const handleCommentPress = () => presentCommentsModal();

  const handleOptionsPress = () => presentOptionsModal();

  const handleUserPress = () => {
    return;
  };

  // Only render video if visible or next (optimization from the guide)
  if (!isVisible && !isNext) {
    return (
      <View style={[styles.placeholderContainer, { height: itemHeight }]} />
    );
  }

  return (
    <>
      <View
        className="relative bg-background"
        style={[styles.videoContainer, { height: itemHeight }]}
      >
        {/* Back Button */}
        <TouchableOpacity
          className="absolute left-4 z-20 flex-row items-center"
          onPress={() => router.back()}
          style={[styles.backButton, { top: insets.top }]}
        >
          <MaterialCommunityIcons
            name="keyboard-backspace"
            size={28}
            color={colors.white}
          />
          <Text className="ml-2 font-metropolis-bold text-xl text-white">
            Profile
          </Text>
        </TouchableOpacity>

        {/* Full Screen Video */}
        <View className="absolute inset-0" style={styles.videoWrapper}>
          <VideoView
            style={styles.videoView}
            player={videoPlayer}
            allowsFullscreen={false}
            nativeControls={false}
            allowsPictureInPicture={false}
            contentFit="cover"
          />
        </View>

        {/* Left Side - User Info */}
        <View
          className="absolute bottom-0 left-0 right-20 p-4"
          style={[
            styles.userInfoContainer,
            { paddingBottom: insets.bottom + 20 },
          ]}
        >
          {/* Username */}
          <TouchableOpacity
            className="mb-3 flex-row items-center"
            onPress={handleUserPress}
            activeOpacity={0.8}
          >
            <Image
              source={
                video.user?.profile_image
                  ? { uri: video.user?.profile_image }
                  : dummyImage
              }
              className="size-10 rounded-full border-2 border-white"
              contentFit="cover"
            />
            <View className="ml-3 flex-1">
              <Text className="font-metropolis-semibold text-base text-white">
                {video.user?.name || 'User'}
              </Text>
            </View>
          </TouchableOpacity>

          {video.liked_by_text && video.liked_by_text.users.length > 0 && (
            <View className="mb-2">
              <View className="flex-row items-center">
                <View className="size-6 rounded-full border border-white">
                  <Image
                    source={
                      video.liked_by_text.users[0].profile_image
                        ? { uri: video.liked_by_text.users[0].profile_image }
                        : dummyImage
                    }
                    className="size-6 rounded-full"
                    contentFit="cover"
                  />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-sm text-white">
                    <Text className="font-metropolis-medium text-white">
                      Liked by {video.liked_by_text.users[0].username}
                      {video.liked_by_text.users.length > 1 && ' and others'}
                    </Text>
                  </Text>
                </View>
              </View>
            </View>
          )}
          {/* Caption */}
          {video.caption && (
            <View className="mb-2">
              <Text className="text-sm leading-5 text-white">
                <Text className="font-metropolis-semibold text-white">
                  {video.user?.name || 'user'}
                </Text>{' '}
                {video.caption}
              </Text>
            </View>
          )}

          {/* Date */}
          <Text className="text-xs text-white/70">
            {formatDate(video.created_at)}
          </Text>
        </View>

        {/* Right Side - Action Icons */}
        <View
          className="absolute bottom-0 right-0 items-center p-4"
          style={[
            styles.actionsContainer,
            { paddingBottom: insets.bottom + 20 },
          ]}
        >
          {/* Like Button */}
          <TouchableOpacity
            className="mb-6 items-center"
            onPress={handleLikePress}
            activeOpacity={0.8}
          >
            <Ionicons
              name={video.is_liked ? 'heart' : 'heart-outline'}
              size={32}
              color={video.is_liked ? '#FF3040' : colors.white}
            />
            {video.total_likes > 0 && (
              <Text className="mt-1 font-metropolis-semibold text-xs text-white">
                {video.total_likes}
              </Text>
            )}
          </TouchableOpacity>

          {/* Comment Button */}
          <TouchableOpacity
            className="mb-6 items-center"
            onPress={handleCommentPress}
            activeOpacity={0.8}
          >
            <Ionicons
              name="chatbubble-outline"
              size={30}
              color={colors.white}
            />
            {video.total_comments > 0 && (
              <Text className="mt-1 font-metropolis-semibold text-xs text-white">
                {video.total_comments}
              </Text>
            )}
          </TouchableOpacity>

          {/* Share Button */}
          <TouchableOpacity
            className="mb-6 items-center"
            onPress={handleSharePress}
            activeOpacity={0.8}
          >
            <Feather name="send" size={28} color={colors.white} />
          </TouchableOpacity>

          {/* Options Button (only for current user) */}
          {currentUserId === video.user.id && (
            <TouchableOpacity
              className="items-center"
              onPress={handleOptionsPress}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons
                name="dots-horizontal-circle-outline"
                size={30}
                color={colors.white}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Liked by section - positioned above user info */}
      </View>

      {/* Comments Modal */}
      <CommentsModal
        postId={video.id}
        modalRef={commentsModalRef}
        commentsCount={video.total_comments}
      />

      {/* Options Modal */}
      <OptionsModal modalRef={optionsModalRef} post={video} />
    </>
  );
}

export default function Videos() {
  const { videoId, userId } = useLocalSearchParams<{
    videoId: string;
    userId: string;
  }>();
  const queryClient = useQueryClient();
  const flatListRef = useRef<FlatList>(null);
  const _insets = useSafeAreaInsets();

  // Reels UI state management
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);

  // Get current user profile to determine video ownership
  const { data: currentUserData } = useGetProfile();
  const currentUserId = currentUserData?.data?.data?.id;

  // Calculate video item height - full screen including navigation bars
  const videoItemHeight = React.useMemo(() => {
    return SCREEN_HEIGHT;
  }, []);

  // Viewability configuration for Reels UI
  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 80,
  });

  // Handle viewable items changed for video playback control
  const onViewableItemsChanged = useCallback(({ changed }: any) => {
    if (changed.length > 0) {
      const visibleItem = changed.find((item: any) => item.isViewable);
      if (visibleItem) {
        setActiveVideoIndex(visibleItem.index);
      }
    }
  }, []);

  // Get current user videos
  const { data: videosData, isLoading } = useGetCurrentUserPosts({
    variables: { userId: Number(userId) || 1, tab: 'reel' },
    enabled: !!userId,
  });

  const videos = videosData?.data?.results || [];
  const likeUnlikeMutation = useLikeUnlikePost();

  // Find the index of the specific video to scroll to
  const targetVideoIndex = videoId
    ? videos.findIndex((video) => video.id.toString() === videoId)
    : -1;

  // Scroll to target video when data is loaded
  useEffect(() => {
    if (targetVideoIndex > -1 && videos.length > 0 && flatListRef.current) {
      // Add a small delay to ensure the FlatList is fully rendered
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: targetVideoIndex,
          animated: false,
        });
      }, 100);
    }
  }, [targetVideoIndex, videos.length]);

  const handleLikePress = (videoId: number) => {
    const video = videos.find((v) => v.id === videoId);
    if (video) {
      const action = video.is_liked ? 'unlike' : 'like';
      console.log(`Attempting to ${action} video ${videoId}`);

      // Optimistic update - immediately update the UI
      const previousData = queryClient.getQueryData([
        'profile',
        'current-user-posts',
        { userId: userId || 1, tab: 'video' },
      ]);

      queryClient.setQueryData(
        [
          'profile',
          'current-user-posts',
          { userId: userId || 1, tab: 'video' },
        ],
        (old: any) => {
          if (!old?.data?.results) return old;

          return {
            ...old,
            data: {
              ...old.data,
              results: old.data.results.map((v: CurrentUserPost) => {
                if (v.id === videoId) {
                  return {
                    ...v,
                    is_liked: action === 'like',
                    total_likes:
                      action === 'like'
                        ? v.total_likes + 1
                        : Math.max(0, v.total_likes - 1),
                  };
                }
                return v;
              }),
            },
          };
        }
      );

      likeUnlikeMutation.mutate(
        { postId: videoId, action },
        {
          onSuccess: (data) => {
            console.log(`Successfully ${action}d video ${videoId}:`, data);
            // Invalidate and refetch to ensure data consistency
            queryClient.invalidateQueries({
              queryKey: ['profile', 'current-user-posts'],
            });
          },
          onError: (error) => {
            console.error(`Failed to ${action} video ${videoId}:`, error);
            // Revert optimistic update on error
            if (previousData) {
              queryClient.setQueryData(
                [
                  'profile',
                  'current-user-posts',
                  { userId: userId || 1, tab: 'video' },
                ],
                previousData
              );
            }
          },
        }
      );
    } else {
      console.warn(`Video ${videoId} not found in videos list`);
    }
  };

  if (isLoading || !userId) {
    return (
      <>
        <FocusAwareStatusBar />
        <View className="flex-1 items-center justify-center bg-background">
          <ActivityIndicator size="large" color={colors.purple} />
        </View>
      </>
    );
  }

  if (videos.length === 0) {
    return (
      <>
        <FocusAwareStatusBar />
        <View className="flex-1 items-center justify-center bg-background">
          <Text className="font-metropolis-medium text-lg text-white">
            No videos yet
          </Text>
          <Text className="mt-2 text-center text-sm text-white/60">
            Upload your first video to get started
          </Text>
        </View>
      </>
    );
  }

  return (
    <>
      <FocusAwareStatusBar />
      <View style={styles.mainContainer}>
        <FlatList
          ref={flatListRef}
          data={videos}
          renderItem={({ item, index }) => (
            <VideoItem
              video={item}
              onLikePress={handleLikePress}
              currentUserId={currentUserId}
              itemHeight={videoItemHeight}
              isVisible={activeVideoIndex === index}
              isNext={Math.abs(index - activeVideoIndex) <= 1}
            />
          )}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          pagingEnabled={true}
          snapToInterval={videoItemHeight}
          snapToAlignment="start"
          decelerationRate="fast"
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig.current}
          getItemLayout={(data, index) => ({
            length: videoItemHeight,
            offset: videoItemHeight * index,
            index,
          })}
          removeClippedSubviews={true}
          bounces={false}
          overScrollMode="never"
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  placeholderContainer: {
    backgroundColor: '#000',
  },
  videoContainer: {
    width: '100%',
    height: SCREEN_HEIGHT,
  },
  backButton: {
    // Position handled by className and dynamic top value
  },
  videoWrapper: {
    width: '100%',
    height: '100%',
  },
  videoView: {
    width: '100%',
    height: '100%',
  },
  userInfoContainer: {
    // Padding handled by className and dynamic paddingBottom
  },
  actionsContainer: {
    // Padding handled by className and dynamic paddingBottom
  },
  mainContainer: {
    flex: 1,
    height: SCREEN_HEIGHT,
    backgroundColor: '#000',
  },
});
