import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { CreateRoomRequest, CreateRoomResponse } from './types';

export const useCreateRoom = createMutation<
  CreateRoomResponse,
  CreateRoomRequest,
  AxiosError
>({
  mutationFn: async (variables) => {
    return client({
      url: 'chat/create-room/',
      method: 'POST',
      data: variables,
    })
      .then((response) => {
        return response.data;
      })
      .catch((error) => {
        throw error;
      });
  },
});
