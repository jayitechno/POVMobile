import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { StoryFeedResponse } from './types';

type Response = StoryFeedResponse;
type Variables = void;

export const useStoryFeed = createQuery<Response, Variables, AxiosError>({
  queryKey: ['story', 'feed'],
  fetcher: () => {
    return client.get('story/all-feed/').then((response) => {
      const { data } = response;
      return data?.data ?? data;
    });
  },
  gcTime: 0,
  staleTime: 0,
  refetchOnWindowFocus: true,
  refetchOnMount: true,
  refetchOnReconnect: true,
});
