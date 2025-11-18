import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { AddHighlightRequest, AddHighlightResponse } from './types';

export const useAddHighlight = createMutation<
  AddHighlightResponse,
  AddHighlightRequest,
  AxiosError
>({
  mutationFn: async (variables) =>
    client({
      url: 'story/add-hightlight/',
      method: 'POST',
      data: variables,
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      }),
});
