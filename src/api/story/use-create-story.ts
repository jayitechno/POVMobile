import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { CreateStoryRequest, CreateStoryResponse } from './types';

export const useCreateStory = createMutation<
  CreateStoryResponse,
  CreateStoryRequest,
  AxiosError
>({
  mutationFn: async (variables) =>
    client({
      url: 'story/create-story/',
      method: 'POST',
      data: variables,
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      }),
});
