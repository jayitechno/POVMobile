import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { FollowUnfollowRequest, FollowUnfollowResponse } from './types';

type Variables = FollowUnfollowRequest;
type Response = FollowUnfollowResponse;

export const useFollowUnfollowUser = createMutation<
  Response,
  Variables,
  AxiosError
>({
  mutationFn: async (variables) => {
    const { userId, option } = variables;

    return client({
      url: `profile/follow/${userId}/?option=${option}`,
      method: 'POST',
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  },
});
