import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useLikeUnlikePost } from '@/api/posts';
import { useGetProfile } from '@/api/profile';
import { useGetHashtagPosts } from '@/api/search';
import type { SearchPost } from '@/api/search/types';
import { FullScreenMediaViewer } from '@/components/full-screen-media-viewer';
import { HashtagGrid } from '@/components/hashtag-grid';
import { colors, FocusAwareStatusBar, Header, Text } from '@/components/ui';

export default function HashtagPosts() {
  const { hashtag, postId } = useLocalSearchParams<{
    hashtag: string;
    postId: string;
  }>();
  const queryClient = useQueryClient();

  // State for navigation between grid and full-screen view
  const [selectedPostIndex, setSelectedPostIndex] = useState<number | null>(
    null
  );
  const [showFullScreen, setShowFullScreen] = useState(false);

  // Get current user profile to determine post ownership
  const { data: currentUserData } = useGetProfile();
  const currentUserId = currentUserData?.data?.data?.id;

  // Get hashtag posts
  const { data: hashtagPostsData, isLoading } = useGetHashtagPosts({
    variables: { hashtag: hashtag || '' },
    enabled: !!hashtag,
  });

  const posts = React.useMemo(
    () => hashtagPostsData?.pages.flatMap((page) => page.data.results) || [],
    [hashtagPostsData?.pages]
  );
  const likeUnlikeMutation = useLikeUnlikePost();

  // Find the index of the specific post to scroll to if postId is provided
  const targetPostIndex = postId
    ? posts.findIndex((post) => post.id.toString() === postId)
    : -1;

  // If postId is provided, go directly to full-screen view
  React.useEffect(() => {
    if (targetPostIndex > -1 && posts.length > 0) {
      setSelectedPostIndex(targetPostIndex);
      setShowFullScreen(true);
    }
  }, [targetPostIndex, posts.length]);

  const handleLikePress = useCallback(
    (postId: number) => {
      const post = posts.find((p) => p.id === postId);
      if (post) {
        const action = post.is_liked ? 'unlike' : 'like';
        console.log(`Attempting to ${action} post ${postId}`);

        // Optimistic update - immediately update the UI
        const previousData = queryClient.getQueryData([
          'search',
          'get-hashtag-posts',
        ]);

        queryClient.setQueryData(
          ['search', 'get-hashtag-posts'],
          (old: any) => {
            if (!old?.pages) return old;

            return {
              ...old,
              pages: old.pages.map((page: any) => ({
                ...page,
                data: {
                  ...page.data,
                  results: page.data.results.map((p: any) => {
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
              })),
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
                queryKey: ['search', 'get-hashtag-posts'],
              });
            },
            onError: (error) => {
              console.error(`Failed to ${action} post ${postId}:`, error);
              // Revert optimistic update on error
              if (previousData) {
                queryClient.setQueryData(
                  ['search', 'get-hashtag-posts'],
                  previousData
                );
              }
            },
          }
        );
      } else {
        console.warn(`Post ${postId} not found in posts list`);
      }
    },
    [posts, queryClient, likeUnlikeMutation]
  );

  const handlePostPress = useCallback((post: SearchPost, index: number) => {
    setSelectedPostIndex(index);
    setShowFullScreen(true);
  }, []);

  const handleBackToGrid = useCallback(() => {
    setShowFullScreen(false);
    setSelectedPostIndex(null);
  }, []);

  if (isLoading || !hashtag) {
    return (
      <>
        <FocusAwareStatusBar />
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
        <View className="flex-1 items-center justify-center bg-background">
          <Text className="font-metropolis-medium text-lg text-white">
            No posts found
          </Text>
          <Text className="mt-2 text-center text-sm text-white/60">
            No posts found for #{hashtag}
          </Text>
        </View>
      </>
    );
  }

  // Show full-screen media viewer if a post is selected
  if (showFullScreen && selectedPostIndex !== null) {
    return (
      <FullScreenMediaViewer
        posts={posts}
        initialIndex={selectedPostIndex}
        onLikePress={handleLikePress}
        currentUserId={currentUserId}
        headerTitle={`#${hashtag}`}
        onBackPress={handleBackToGrid}
      />
    );
  }

  // Show grid view by default
  return (
    <View className="flex-1 bg-background">
      <Header title={`#${hashtag}`} />
      <HashtagGrid
        posts={posts}
        onPostPress={handlePostPress}
        isLoading={isLoading}
        emptyStateTitle="No posts found"
        emptyStateMessage={`No posts found for #${hashtag}`}
      />
    </View>
  );
}
