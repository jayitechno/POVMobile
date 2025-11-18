import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { AddCommentRequest, AddCommentResponse } from './types';

export const useAddComment = createMutation<
  AddCommentResponse,
  AddCommentRequest,
  AxiosError
>({
  mutationFn: async (variables) => {
    const { postId, content, parent_id } = variables;
    return client({
      url: `post/add-comment/${postId}/`,
      method: 'POST',
      data: {
        content,
        ...(parent_id && { parent_id }),
      },
    })
      .then((response) => {
        return response.data;
      })
      .catch((error) => {
        throw error;
      });
  },
});
