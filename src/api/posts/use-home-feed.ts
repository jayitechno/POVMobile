import type { AxiosError } from 'axios';
import { createInfiniteQuery } from 'react-query-kit';

import { client } from '../common';
import type { HomeFeedResponse } from './types';

type Response = HomeFeedResponse;
type Variables = {
  emoji?: string;
  tab?: 'suggest' | 'following';
};

export const useHomeFeed = createInfiniteQuery<
  Response,
  Variables,
  AxiosError,
  string | null
>({
  queryKey: ['post', 'home-feed'],
  initialPageParam: null,
  fetcher: (variables, { pageParam }) => {
    const params = new URLSearchParams();

    if (variables?.tab) {
      params.append('tab', variables.tab);
    }

    if (variables?.emoji) {
      params.append('emoji', variables.emoji);
    }

    // Use the next URL if provided, otherwise use the initial URL
    const url = pageParam || `post/home-feed/?${params.toString()}`;

    return client.get(url).then((response) => response.data);
  },
  getNextPageParam: (lastPage) => {
    return lastPage.data.next;
  },
});
