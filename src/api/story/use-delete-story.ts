import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { DeleteStoryRequest, DeleteStoryResponse } from './types';

export const useDeleteStory = createMutation<
  DeleteStoryResponse,
  DeleteStoryRequest,
  AxiosError
>({
  mutationFn: async (variables) =>
    client({
      url: `story/delete-story/${variables.storyId}/`,
      method: 'DELETE',
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      }),
});
