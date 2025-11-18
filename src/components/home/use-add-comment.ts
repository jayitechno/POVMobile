import { useQueryClient } from '@tanstack/react-query';

import { useAddComment } from '@/api/posts';
import type { HomeFeedResponse } from '@/api/posts/types';

export function useAddCommentWithOptimisticUpdate(postId: number) {
  const queryClient = useQueryClient();

  return useAddComment({
    onMutate: async () => {
      // Cancel any outgoing refetches for home feed
      await queryClient.cancelQueries({ queryKey: ['post', 'home-feed'] });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData<HomeFeedResponse>([
        'post',
        'home-feed',
      ]);

      // Optimistically update the home feed comment count
      queryClient.setQueryData<HomeFeedResponse>(
        ['post', 'home-feed'],
        (old) => {
          if (!old?.data) return old;

          return {
            ...old,
            data: {
              ...old.data,
              results: old.data.results.map((post) => {
                if (post.id === postId) {
                  return {
                    ...post,
                    total_comments: post.total_comments + 1,
                  };
                }
                return post;
              }),
            },
          };
        }
      );

      return { previousData };
    },
    onSuccess: () => {
      // Invalidate comments query to refetch the comments list
      queryClient.invalidateQueries({
        queryKey: ['post', 'comments'],
      });
    },
    onError: (error, variables, context) => {
      // Revert the optimistic update on error
      if (context?.previousData) {
        queryClient.setQueryData(['post', 'home-feed'], context.previousData);
      }
      console.log('Error adding comment:', error);
    },
    onSettled: () => {
      // Always refetch home feed to ensure data consistency
      queryClient.invalidateQueries({ queryKey: ['post', 'home-feed'] });

      // Also invalidate profile posts queries to update comment counts in profile/videos tabs
      queryClient.invalidateQueries({
        queryKey: ['profile', 'current-user-posts'],
      });
    },
  });
}
