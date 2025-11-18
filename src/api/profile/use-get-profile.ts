import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { GetProfileResponse } from './types';

type Variables = void;

export const useGetProfile = createQuery<GetProfileResponse, Variables>({
  queryKey: ['profile', 'my-profile'],
  fetcher: () => {
    return client.get('profile/my-profile/');
  },
});
