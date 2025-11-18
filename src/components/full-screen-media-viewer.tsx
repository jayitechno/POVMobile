import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Share,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

const { height: screenHeight } = Dimensions.get('window');

// Generic post type that can work with different post structures
type GenericPost = {
  id: number;
  caption: string;
  created_at: string;
  media: {
    id: number;
    file: string;
    media_type: 'image' | 'video';
    thumbnail?: string;
    order: number;
  }[];
  total_likes: number;
  total_comments: number;
  is_liked: boolean;
  liked_by_text?: {
    users: {
      username: string;
      profile_image?: string;
    }[];
  };
  user: {
    id: number;
    name: string;
    username: string;
    profile_image?: string;
  };
};

type MediaViewerItemProps = {
  post: GenericPost;
  onLikePress: (postId: number) => void;
  currentUserId?: number;
  itemHeight: number;
  isVisible: boolean;
  isNext: boolean;
  headerTitle?: string;
  onBackPress?: () => void;
};

function MediaViewerItem({
  post,
  onLikePress,
  currentUserId,
  itemHeight,
  isVisible,
  isNext,
  headerTitle,
  onBackPress,
}: MediaViewerItemProps) {
  const { ref: commentsModalRef, present: presentCommentsModal } = useModal();
  const { ref: optionsModalRef, present: presentOptionsModal } = useModal();
  const insets = useSafeAreaInsets();

  // Get the first video media item
  const videoMedia = post.media.find((media) => media.media_type === 'video');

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

  const handleLikePress = () => onLikePress(post.id);

  const handleSharePress = () =>
    Share.share({ message: `Check out this post: ${post.caption}` });

  const handleCommentPress = () => presentCommentsModal();

  const handleOptionsPress = () => presentOptionsModal();

  const handleUserPress = () => {};

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  // Only render media if visible or next (optimization)
  if (!isVisible && !isNext) {
    return (
      <View style={[styles.placeholderContainer, { height: itemHeight }]} />
    );
  }

  return (
    <>
      <View
        className="relative bg-background"
        style={[styles.mediaContainer, { height: itemHeight }]}
      >
        {/* Back Button */}
        <TouchableOpacity
          className="absolute left-4 z-20 flex-row items-center"
          onPress={handleBackPress}
          style={[styles.backButton, { top: insets.top }]}
        >
          <MaterialCommunityIcons
            name="keyboard-backspace"
            size={28}
            color={colors.white}
          />
          {headerTitle && (
            <Text className="ml-2 font-metropolis-bold text-xl text-white">
              {headerTitle}
            </Text>
          )}
        </TouchableOpacity>

        {/* Full Screen Media */}
        <View className="absolute inset-0" style={styles.mediaWrapper}>
          {videoMedia && isVisible ? (
            <VideoView
              style={styles.videoView}
              player={videoPlayer}
              allowsFullscreen={false}
              nativeControls={false}
              allowsPictureInPicture={false}
              contentFit="cover"
            />
          ) : (
            <Image
              source={{
                uri:
                  videoMedia?.thumbnail ||
                  videoMedia?.file ||
                  post.media[0]?.file,
              }}
              style={styles.imageView}
              contentFit="cover"
            />
          )}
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
                post.user?.profile_image
                  ? { uri: post.user?.profile_image }
                  : dummyImage
              }
              className="size-10 rounded-full border-2 border-white"
              contentFit="cover"
            />
            <View className="ml-3 flex-1">
              <Text className="font-metropolis-semibold text-base text-white">
                {post.user?.name || 'User'}
              </Text>
            </View>
          </TouchableOpacity>

          {post.liked_by_text && post.liked_by_text.users.length > 0 && (
            <View className="mb-2">
              <View className="flex-row items-center">
                <View className="size-6 rounded-full border border-white">
                  <Image
                    source={
                      post.liked_by_text.users[0].profile_image
                        ? { uri: post.liked_by_text.users[0].profile_image }
                        : dummyImage
                    }
                    className="size-6 rounded-full"
                    contentFit="cover"
                  />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-sm text-white">
                    <Text className="font-metropolis-medium text-white">
                      Liked by {post.liked_by_text.users[0].username}
                      {post.liked_by_text.users.length > 1 && ' and others'}
                    </Text>
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Caption */}
          {post.caption && (
            <View className="mb-2">
              <Text className="text-sm leading-5 text-white">
                <Text className="font-metropolis-semibold text-white">
                  {post.user?.name || 'user'}
                </Text>{' '}
                {post.caption}
              </Text>
            </View>
          )}

          {/* Date */}
          <Text className="text-xs text-white/70">
            {formatDate(post.created_at)}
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
              name={post.is_liked ? 'heart' : 'heart-outline'}
              size={32}
              color={post.is_liked ? '#FF3040' : colors.white}
            />
            {post.total_likes > 0 && (
              <Text className="mt-1 font-metropolis-semibold text-xs text-white">
                {post.total_likes}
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
            {post.total_comments > 0 && (
              <Text className="mt-1 font-metropolis-semibold text-xs text-white">
                {post.total_comments}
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
          {currentUserId === post.user.id && (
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
      </View>

      {/* Comments Modal */}
      <CommentsModal
        postId={post.id}
        modalRef={commentsModalRef}
        commentsCount={post.total_comments}
      />

      {/* Options Modal */}
      <OptionsModal modalRef={optionsModalRef} post={post as any} />
    </>
  );
}

type FullScreenMediaViewerProps = {
  posts: GenericPost[];
  initialIndex?: number;
  onLikePress: (postId: number) => void;
  currentUserId?: number;
  headerTitle?: string;
  onBackPress?: () => void;
  onPostChange?: (index: number) => void;
};

export function FullScreenMediaViewer({
  posts,
  initialIndex = 0,
  onLikePress,
  currentUserId,
  headerTitle,
  onBackPress,
  onPostChange,
}: FullScreenMediaViewerProps) {
  const flatListRef = useRef<FlatList>(null);
  const _insets = useSafeAreaInsets();

  // Media viewer UI state management
  const [activePostIndex, setActivePostIndex] = useState(initialIndex);

  // Calculate post item height - full screen
  const postItemHeight = React.useMemo(() => {
    return screenHeight;
  }, []);

  // Viewability configuration
  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 80,
  });

  // Handle viewable items changed for media playback control
  const onViewableItemsChanged = useCallback(
    ({ changed }: any) => {
      if (changed.length > 0) {
        const visibleItem = changed.find((item: any) => item.isViewable);
        if (visibleItem) {
          setActivePostIndex(visibleItem.index);
          if (onPostChange) {
            onPostChange(visibleItem.index);
          }
        }
      }
    },
    [onPostChange]
  );

  // Scroll to initial index when data is loaded
  useEffect(() => {
    if (initialIndex > -1 && posts.length > 0 && flatListRef.current) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: initialIndex,
          animated: false,
        });
      }, 100);
    }
  }, [initialIndex, posts.length]);

  if (posts.length === 0) {
    return null;
  }

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-background" style={[styles.mainContainer]}>
        <FlatList
          ref={flatListRef}
          data={posts}
          renderItem={({ item, index }) => (
            <View style={[styles.postItemWrapper, { height: postItemHeight }]}>
              <MediaViewerItem
                post={item}
                onLikePress={onLikePress}
                currentUserId={currentUserId}
                itemHeight={postItemHeight}
                isVisible={activePostIndex === index}
                isNext={Math.abs(index - activePostIndex) <= 1}
                headerTitle={headerTitle}
                onBackPress={onBackPress}
              />
            </View>
          )}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          pagingEnabled={true}
          snapToInterval={postItemHeight}
          snapToAlignment="start"
          decelerationRate="fast"
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig.current}
          getItemLayout={(data, index) => ({
            length: postItemHeight,
            offset: postItemHeight * index,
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
    // Empty container for non-visible posts
  },
  mediaContainer: {
    width: '100%',
  },
  backButton: {
    // Position handled by className and dynamic top value
  },
  mediaWrapper: {
    width: '100%',
    height: '100%',
  },
  videoView: {
    width: '100%',
    height: '100%',
  },
  imageView: {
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
    // Padding handled by dynamic paddingTop
  },
  postItemWrapper: {
    // Height handled by dynamic height value
  },
});
