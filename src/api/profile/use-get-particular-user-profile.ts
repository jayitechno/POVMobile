import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { GetParticularUserProfileResponse } from './types';

type Variables = {
  userId: number;
};

export const useGetParticularUserProfile = createQuery<
  GetParticularUserProfileResponse,
  Variables
>({
  queryKey: ['profile', 'particular-user'],
  fetcher: (variables) => {
    return client.get(`profile/get-particular-user/${variables.userId}/`);
  },
});
