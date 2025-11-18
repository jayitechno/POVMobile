import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { PinUnpinPostRequest, PinUnpinPostResponse } from './types';

type Variables = {
  postId: number;
  data: PinUnpinPostRequest;
};
type Response = PinUnpinPostResponse;

export const usePinUnpinPost = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) => {
    return client({
      url: `post/pin-unpin/${variables.postId}/`,
      method: 'POST',
      data: variables.data,
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  },
});
