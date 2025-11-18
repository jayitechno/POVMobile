import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useRef, useState } from 'react';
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

import { CommentsModal } from '@/components/home/comments-modal';
import { OptionsModal } from '@/components/home/options-modal';
import {
  colors,
  FocusAwareStatusBar,
  Image,
  Text,
  useModal,
} from '@/components/ui';
import { MoreDots } from '@/components/ui/icons';
import { dummyImage } from '@/lib/images';
import { formatDate } from '@/lib/utils';

const { width: screenWidth } = Dimensions.get('window');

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

type MediaListProps = {
  posts: GenericPost[];
  isLoading?: boolean;
  onLikePress: (postId: number) => void;
  currentUserId?: number;
  onPostPress?: (post: GenericPost, index: number) => void;
  showHeader?: boolean;
  headerTitle?: string;
  onBackPress?: () => void;
  emptyStateTitle?: string;
  emptyStateMessage?: string;
  enableVideoPlayback?: boolean;
};

type PostItemProps = {
  post: GenericPost;
  onLikePress: (postId: number) => void;
  currentUserId?: number;
  onPostPress?: (post: GenericPost, index: number) => void;
  enableVideoPlayback?: boolean;
};

function PostItem({
  post,
  onLikePress,
  currentUserId,
  onPostPress,
  enableVideoPlayback = true,
}: PostItemProps) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const { ref: commentsModalRef, present: presentCommentsModal } = useModal();
  const { ref: optionsModalRef, present: presentOptionsModal } = useModal();
  const hasMultipleMedia = post.media.length > 1;

  // Get the first video media item for video playback
  const videoMedia = post.media.find((media) => media.media_type === 'video');

  const videoPlayer = useVideoPlayer(videoMedia?.file || '', (player) => {
    player.loop = true;
    player.muted = true; // Start muted for better UX
  });

  const handleLikePress = () => onLikePress(post.id);

  const handleSharePress = () =>
    Share.share({ message: `Check out this post: ${post.caption}` });

  const handleCommentPress = () => presentCommentsModal();

  const handleOptionsPress = () => presentOptionsModal();

  const handleUserPress = () => {};

  const handlePostPress = () => {
    if (onPostPress) {
      onPostPress(post, 0); // Index not used in this context
    }
  };

  const renderMediaItem = ({
    item,
    index: _index,
  }: {
    item: any;
    index: number;
  }) => {
    const isVideo = item.media_type === 'video';

    return (
      <View style={{ width: screenWidth, height: 400 }}>
        {isVideo && enableVideoPlayback ? (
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
            source={{ uri: isVideo ? item.thumbnail || item.file : item.file }}
            style={{ flex: 1 }}
            contentFit={isVideo ? 'cover' : 'contain'}
          />
        )}
      </View>
    );
  };

  return (
    <>
      <TouchableOpacity
        className="mb-4 bg-background"
        onPress={handlePostPress}
        activeOpacity={0.95}
      >
        {/* Post Header */}
        <View className="flex-row items-center justify-between px-4 py-3">
          <TouchableOpacity
            className="flex-1 flex-row items-center"
            onPress={handleUserPress}
            activeOpacity={1}
          >
            <Image
              source={
                post.user?.profile_image
                  ? { uri: post.user?.profile_image }
                  : dummyImage
              }
              className="size-12 rounded-full"
              contentFit="cover"
            />
            <View className="ml-3 flex-1">
              <Text className="font-metropolis-semibold text-lg text-white">
                {post.user?.name || 'User'}
              </Text>
            </View>
          </TouchableOpacity>
          {currentUserId === post.user.id && (
            <TouchableOpacity onPress={handleOptionsPress}>
              <MoreDots color={colors.white} size={20} />
            </TouchableOpacity>
          )}
        </View>

        {/* Post Media */}
        <View className="relative">
          <FlatList
            data={post.media}
            renderItem={renderMediaItem}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(
                event.nativeEvent.contentOffset.x / screenWidth
              );
              setActiveMediaIndex(index);
            }}
          />

          {/* Media pagination indicators */}
          {hasMultipleMedia && (
            <View className="absolute top-4 w-full flex-row justify-center">
              <View className="flex-row rounded-full bg-black/30 px-2 py-1">
                {post.media.map((_, index) => (
                  <View
                    key={index}
                    className={`mx-0.5 size-1.5 rounded-full ${
                      index === activeMediaIndex ? 'bg-white' : 'bg-white/40'
                    }`}
                  />
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Post Actions */}
        <View className="px-4 py-3">
          <View className="mb-3 flex-row items-center justify-between">
            <View className="flex-row items-center gap-1">
              <TouchableOpacity onPress={handleLikePress}>
                <Ionicons
                  name={post.is_liked ? 'heart' : 'heart-outline'}
                  size={28}
                  color={post.is_liked ? '#FF3040' : colors.white}
                />
              </TouchableOpacity>
              {post.total_likes > 0 && (
                <Text className="font-metropolis-semibold text-sm text-white">
                  {post.total_likes}
                </Text>
              )}
              <View className="w-4" />
              <TouchableOpacity onPress={handleCommentPress}>
                <Ionicons
                  name="chatbubble-outline"
                  size={26}
                  color={colors.white}
                />
              </TouchableOpacity>
              {post.total_comments > 0 && (
                <Text className="font-metropolis-semibold text-sm text-white">
                  {post.total_comments}
                </Text>
              )}
              <View className="w-4" />
              <TouchableOpacity onPress={handleSharePress}>
                <Feather name="send" size={24} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Liked by section */}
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

          {/* Post Caption */}
          {post.caption && (
            <View className="mb-2">
              <Text className="text-sm text-white">
                <Text className="font-metropolis-semibold text-white">
                  {post.user?.name || 'user'}
                </Text>{' '}
                {post.caption}
              </Text>
            </View>
          )}

          {/* Post Date */}
          <Text className="text-xs text-postText">
            {formatDate(post.created_at)}
          </Text>
        </View>
      </TouchableOpacity>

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

export function MediaList({
  posts,
  isLoading = false,
  onLikePress,
  currentUserId,
  onPostPress,
  showHeader = false,
  headerTitle = '',
  onBackPress,
  emptyStateTitle = 'No posts yet',
  emptyStateMessage = 'Posts will appear here',
  enableVideoPlayback = true,
}: MediaListProps) {
  const flatListRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();

  if (isLoading) {
    return (
      <>
        <FocusAwareStatusBar />
        {showHeader && (
          <View
            className="flex-row items-center justify-between px-4 py-3"
            style={{ paddingTop: insets.top + 10 }}
          >
            {onBackPress && (
              <TouchableOpacity onPress={onBackPress}>
                <MaterialCommunityIcons
                  name="keyboard-backspace"
                  size={28}
                  color={colors.white}
                />
              </TouchableOpacity>
            )}
            <Text className="font-metropolis-bold text-xl text-white">
              {headerTitle}
            </Text>
            <View style={{ width: 28 }} />
          </View>
        )}
        <View className="flex-1 items-center justify-center bg-background">
          <ActivityIndicator size="large" color={colors.purple} />
        </View>
      </>
    );
  }

  if (posts.length === 0) {
    return (
      <>
        <FocusAwareStatusBar />
        {showHeader && (
          <View
            className="flex-row items-center justify-between px-4 py-3"
            style={{ paddingTop: insets.top + 10 }}
          >
            {onBackPress && (
              <TouchableOpacity onPress={onBackPress}>
                <MaterialCommunityIcons
                  name="keyboard-backspace"
                  size={28}
                  color={colors.white}
                />
              </TouchableOpacity>
            )}
            <Text className="font-metropolis-bold text-xl text-white">
              {headerTitle}
            </Text>
            <View style={{ width: 28 }} />
          </View>
        )}
        <View className="flex-1 items-center justify-center bg-background px-6">
          <Text className="font-metropolis-medium text-lg text-white">
            {emptyStateTitle}
          </Text>
          <Text className="mt-2 text-center text-sm text-white/60">
            {emptyStateMessage}
          </Text>
        </View>
      </>
    );
  }

  return (
    <>
      <FocusAwareStatusBar />
      {showHeader && (
        <View
          className="flex-row items-center justify-between px-4 py-3"
          style={{ paddingTop: insets.top + 10 }}
        >
          {onBackPress && (
            <TouchableOpacity onPress={onBackPress}>
              <MaterialCommunityIcons
                name="keyboard-backspace"
                size={28}
                color={colors.white}
              />
            </TouchableOpacity>
          )}
          <Text className="font-metropolis-bold text-xl text-white">
            {headerTitle}
          </Text>
          <View style={{ width: 28 }} />
        </View>
      )}
      <View className="flex-1 bg-background">
        <FlatList
          ref={flatListRef}
          data={posts}
          renderItem={({ item }) => (
            <PostItem
              post={item}
              onLikePress={onLikePress}
              currentUserId={currentUserId}
              onPostPress={onPostPress}
              enableVideoPlayback={enableVideoPlayback}
            />
          )}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  videoView: {
    width: '100%',
    height: '100%',
  },
});
