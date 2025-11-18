import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';

type SeenPostRequest = {
  post_ids: number[];
};

type SeenPostResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: null;
};

export const useSeenPost = createMutation<
  SeenPostResponse,
  SeenPostRequest,
  AxiosError
>({
  mutationFn: (variables) => {
    return client
      .post('post/seen-post/', variables)
      .then((response) => response.data);
  },
});
