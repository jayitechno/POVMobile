import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { CreatePostRequest, CreatePostResponse } from './types';

export const useCreatePost = createMutation<
  CreatePostResponse,
  CreatePostRequest,
  AxiosError
>({
  mutationFn: async (variables) => {
    return client({
      url: 'post/create-post/',
      method: 'POST',
      data: variables,
    })
      .then((response) => {
        return response.data;
      })
      .catch((error) => {
        throw error;
      });
  },
});
