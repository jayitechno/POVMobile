import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { ChatMessagesResponse } from './types';

type Variables = {
  roomId: number;
  cursor?: string;
};

export const useListMessages = createQuery<
  ChatMessagesResponse,
  Variables,
  AxiosError
>({
  queryKey: ['chat-messages'],
  fetcher: async (variables) => {
    const params = variables.cursor ? { cursor: variables.cursor } : undefined;

    return client({
      url: `chat/list-messages/${variables.roomId}/`,
      method: 'GET',
      params,
    })
      .then((response) => {
        return response.data;
      })
      .catch((error) => {
        throw error;
      });
  },
});
