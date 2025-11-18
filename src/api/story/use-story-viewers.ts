import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { StoryViewersRequest, StoryViewersResponse } from './types';

export const useStoryViewers = createQuery<
  StoryViewersResponse,
  StoryViewersRequest,
  AxiosError
>({
  queryKey: ['story-viewers'],
  fetcher: async (variables) =>
    client({
      url: `story/view-story/${variables.storyId}/`,
      method: 'GET',
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      }),
});
