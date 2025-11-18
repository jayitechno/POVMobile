import { Feather, Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Share,
  TouchableOpacity,
  View,
} from 'react-native';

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
import { MoreDots } from '@/components/ui/icons';
import { dummyImage } from '@/lib/images';
import { formatDate } from '@/lib/utils';

const { width: screenWidth } = Dimensions.get('window');

type PostItemProps = {
  post: CurrentUserPost;
  onLikePress: (postId: number) => void;
  currentUserId?: number;
};

function PostItem({ post, onLikePress, currentUserId }: PostItemProps) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const { ref: commentsModalRef, present: presentCommentsModal } = useModal();
  const { ref: optionsModalRef, present: presentOptionsModal } = useModal();
  const hasMultipleMedia = post.media.length > 1;

  const handleLikePress = () => onLikePress(post.id);

  const handleSharePress = () =>
    Share.share({ message: `Check out this post: ${post.caption}` });

  const handleCommentPress = () => presentCommentsModal();

  const handleOptionsPress = () => presentOptionsModal();

  const handleUserPress = () => {};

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
        {isVideo ? (
          <Image
            source={{ uri: item.thumbnail || item.file }}
            style={{ flex: 1 }}
            contentFit="cover"
          />
        ) : (
          <Image
            source={{ uri: item.file }}
            style={{ flex: 1 }}
            contentFit="contain"
          />
        )}
      </View>
    );
  };

  return (
    <>
      <View className="mb-4 bg-background">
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
                {/* Single profile picture */}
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

                {/* Liked by text */}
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
      </View>

      {/* Comments Modal - moved inside PostItem */}
      <CommentsModal
        postId={post.id}
        modalRef={commentsModalRef}
        commentsCount={post.total_comments}
      />

      {/* Options Modal */}
      <OptionsModal modalRef={optionsModalRef} post={post} />
    </>
  );
}

export default function Posts() {
  const { postId, userId } = useLocalSearchParams<{
    postId: string;
    userId: string;
  }>();
  const queryClient = useQueryClient();
  const flatListRef = useRef<FlatList>(null);

  // Get current user profile to determine post ownership
  const { data: currentUserData } = useGetProfile();
  const currentUserId = currentUserData?.data?.data?.id;

  // Get current user posts
  const { data: postsData, isLoading } = useGetCurrentUserPosts({
    variables: { userId: Number(userId) || 1, tab: 'post' },
    enabled: !!userId,
  });

  const posts = postsData?.data?.results || [];
  const likeUnlikeMutation = useLikeUnlikePost();

  // Find the index of the specific post to scroll to
  const targetPostIndex = postId
    ? posts.findIndex((post) => post.id.toString() === postId)
    : -1;

  // Scroll to target post when data is loaded
  useEffect(() => {
    if (targetPostIndex > -1 && posts.length > 0 && flatListRef.current) {
      // Add a small delay to ensure the FlatList is fully rendered
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: targetPostIndex,
          animated: false,
        });
      }, 100);
    }
  }, [targetPostIndex, posts.length]);

  const handleLikePress = (postId: number) => {
    const post = posts.find((p) => p.id === postId);
    if (post) {
      const action = post.is_liked ? 'unlike' : 'like';
      console.log(`Attempting to ${action} post ${postId}`);

      // Optimistic update - immediately update the UI
      const previousData = queryClient.getQueryData([
        'profile',
        'current-user-posts',
        { userId: userId || 1, tab: 'post' },
      ]);

      queryClient.setQueryData(
        ['profile', 'current-user-posts', { userId: userId || 1, tab: 'post' }],
        (old: any) => {
          if (!old?.data?.results) return old;

          return {
            ...old,
            data: {
              ...old.data,
              results: old.data.results.map((p: CurrentUserPost) => {
                if (p.id === postId) {
                  return {
                    ...p,
                    is_liked: action === 'like',
                    total_likes:
                      action === 'like'
                        ? p.total_likes + 1
                        : Math.max(0, p.total_likes - 1),
                  };
                }
                return p;
              }),
            },
          };
        }
      );

      likeUnlikeMutation.mutate(
        { postId, action },
        {
          onSuccess: (data) => {
            console.log(`Successfully ${action}d post ${postId}:`, data);
            // Invalidate and refetch to ensure data consistency
            queryClient.invalidateQueries({
              queryKey: ['profile', 'current-user-posts'],
            });
          },
          onError: (error) => {
            console.error(`Failed to ${action} post ${postId}:`, error);
            // Revert optimistic update on error
            if (previousData) {
              queryClient.setQueryData(
                [
                  'profile',
                  'current-user-posts',
                  { userId: userId || 1, tab: 'post' },
                ],
                previousData
              );
            }
          },
        }
      );
    } else {
      console.warn(`Post ${postId} not found in posts list`);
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

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-background">
        <FlatList
          ref={flatListRef}
          data={posts}
          renderItem={({ item }) => (
            <PostItem
              post={item}
              onLikePress={handleLikePress}
              currentUserId={currentUserId}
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
