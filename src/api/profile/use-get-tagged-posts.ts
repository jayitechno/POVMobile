import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { GetTaggedPostsResponse } from './types';

type Variables = void;

export const useGetTaggedPosts = createQuery<GetTaggedPostsResponse, Variables>(
  {
    queryKey: ['profile', 'tagged-posts'],
    fetcher: () => {
      return client
        .get('post/get-user-tagged-posts/')
        .then((response) => response.data);
    },
  }
);
