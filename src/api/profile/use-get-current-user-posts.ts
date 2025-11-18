import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { GetCurrentUserPostsResponse } from './types';

type Variables = {
  userId: number;
  tab?: 'post' | 'reel';
};

export const useGetCurrentUserPosts = createQuery<
  GetCurrentUserPostsResponse,
  Variables
>({
  queryKey: ['profile', 'current-user-posts'],
  fetcher: ({ userId, tab = 'post' }) => {
    return client
      .get(`post/current-user-posts/${userId}/?tab=${tab}`)
      .then((response) => response.data);
  },
});
