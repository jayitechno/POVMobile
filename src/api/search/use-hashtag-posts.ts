import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { SearchPost } from './types';

type HashtagPostsResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    posts: SearchPost[];
    hashtag: string;
    total_posts: number;
  };
};

type Variables = {
  hashtag: string;
  page?: number;
  limit?: number;
};

export const useHashtagPosts = createQuery<
  HashtagPostsResponse,
  Variables,
  AxiosError
>({
  queryKey: ['search', 'hashtag-posts'],
  fetcher: (variables) => {
    const { hashtag, page = 1, limit = 20 } = variables;
    return client
      .get(
        `post/hashtag-posts/${encodeURIComponent(hashtag)}/?page=${page}&limit=${limit}`
      )
      .then((response) => response.data);
  },
});
