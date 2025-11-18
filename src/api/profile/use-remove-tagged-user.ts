import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type {
  RemoveTaggedUserRequest,
  RemoveTaggedUserResponse,
} from './types';

type Variables = RemoveTaggedUserRequest;
type Response = RemoveTaggedUserResponse;

export const useRemoveTaggedUser = createMutation<
  Response,
  Variables,
  AxiosError
>({
  mutationFn: async (variables) => {
    return client({
      url: `post/remove-tagged-user/${variables.taggedUserId}/`,
      method: 'DELETE',
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  },
});
