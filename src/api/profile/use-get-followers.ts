import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { GetFollowersResponse } from './types';

type Variables = {
  userId: number;
};

export const useGetFollowers = createQuery<
  GetFollowersResponse,
  Variables,
  AxiosError
>({
  queryKey: ['profile', 'followers'],
  fetcher: (variables) => {
    return client
      .get(`profile/followers/listing/${variables.userId}/`)
      .then((response) => response.data);
  },
});
