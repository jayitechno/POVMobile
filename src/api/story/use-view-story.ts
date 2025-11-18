import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { ViewStoryRequest, ViewStoryResponse } from './types';

export const useViewStory = createMutation<
  ViewStoryResponse,
  ViewStoryRequest,
  AxiosError
>({
  mutationFn: async (variables) =>
    client({
      url: `story/get-user-story/${variables.storyId}/`,
      method: 'POST',
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      }),
});
