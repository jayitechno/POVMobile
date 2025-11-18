import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { DeleteRoomRequest, DeleteRoomResponse } from './types';

export const useDeleteRoom = createMutation<
  DeleteRoomResponse,
  DeleteRoomRequest,
  AxiosError
>({
  mutationFn: async (variables) => {
    return client({
      url: `chat/delete-chat/${variables.room_id}/`,
      method: 'DELETE',
    })
      .then((response) => {
        return response.data;
      })
      .catch((error) => {
        throw error;
      });
  },
});
