import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { DeletePostRequest, DeletePostResponse } from './types';

type Variables = DeletePostRequest;
type Response = DeletePostResponse;

export const useDeletePost = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) => {
    return client({
      url: `post/delete-post/${variables.postId}/`,
      method: 'DELETE',
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  },
});
