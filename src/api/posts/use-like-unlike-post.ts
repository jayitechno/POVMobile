import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { LikeUnlikePostRequest, LikeUnlikePostResponse } from './types';

export const useLikeUnlikePost = createMutation<
  LikeUnlikePostResponse,
  LikeUnlikePostRequest,
  AxiosError
>({
  mutationFn: async (variables) => {
    const { postId, action } = variables;
    return client({
      url: `post/like-unlike/${postId}/?action=${action}`,
      method: 'POST',
    })
      .then((response) => {
        return response.data;
      })
      .catch((error) => {
        throw error;
      });
  },
});
