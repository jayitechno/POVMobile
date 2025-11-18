import { useQueryClient } from '@tanstack/react-query';

import { useLikeUnlikePost } from '@/api/posts';
import type { HomeFeedResponse } from '@/api/posts/types';

type FeedData = {
  id: string;
  isLiked: boolean;
};

export function useLikePost() {
  const queryClient = useQueryClient();
  const likeUnlikeMutation = useLikeUnlikePost();

  const handleLikePress = async (feed: FeedData) => {
    const postId = parseInt(feed.id);
    const action = feed.isLiked ? 'unlike' : 'like';
    const isLiking = action === 'like';

    // Cancel any outgoing refetches
    await queryClient.cancelQueries({ queryKey: ['post', 'home-feed'] });

    // Snapshot the previous value
    const previousData = queryClient.getQueryData<HomeFeedResponse>([
      'post',
      'home-feed',
    ]);

    // Optimistically update the cache
    queryClient.setQueryData<HomeFeedResponse>(['post', 'home-feed'], (old) => {
      if (!old?.data) return old;

      return {
        ...old,
        data: {
          ...old.data,
          results: old.data.results.map((post) => {
            if (post.id === postId) {
              return {
                ...post,
                is_liked: isLiking,
                total_likes: isLiking
                  ? post.total_likes + 1
                  : Math.max(0, post.total_likes - 1),
              };
            }
            return post;
          }),
        },
      };
    });

    try {
      await likeUnlikeMutation.mutateAsync({ postId, action });
    } catch (error) {
      if (previousData) {
        queryClient.setQueryData(['post', 'home-feed'], previousData);
      }
      console.log('Failed to like post:', error);
    } finally {
      queryClient.invalidateQueries({ queryKey: ['post', 'home-feed'] });
    }
  };

  return {
    handleLikePress,
    isLoading: likeUnlikeMutation.isPending,
  };
}
