import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { GetFollowingResponse } from './types';

type Variables = {
  userId: number;
};

export const useGetFollowing = createQuery<
  GetFollowingResponse,
  Variables,
  AxiosError
>({
  queryKey: ['profile', 'following'],
  fetcher: (variables) => {
    return client
      .get(`profile/following/listing/${variables.userId}/`)
      .then((response) => response.data);
  },
});
