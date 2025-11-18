import type { AxiosError } from 'axios';
import { createInfiniteQuery } from 'react-query-kit';

import { client } from '../common';
import type { SearchPost } from './types';

type GetHashtagPostsResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    next: string | null;
    previous: string | null;
    results: SearchPost[];
  };
};

type Variables = {
  hashtag: string;
};

export const useGetHashtagPosts = createInfiniteQuery<
  GetHashtagPostsResponse,
  Variables,
  AxiosError,
  string | null
>({
  queryKey: ['search', 'get-hashtag-posts'],
  initialPageParam: null,
  fetcher: (variables, { pageParam }) => {
    const { hashtag } = variables;
    // Ensure hashtag starts with # if not already present
    const formattedHashtag = hashtag.startsWith('#') ? hashtag : `#${hashtag}`;

    // Use the next URL if provided, otherwise use the initial URL
    const url =
      pageParam ||
      `post/get-hastag-posts/?hashtag=${encodeURIComponent(formattedHashtag)}`;

    return client.get(url).then((response) => response.data);
  },
  getNextPageParam: (lastPage) => {
    return lastPage.data.next;
  },
});
