import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { ListChatUsersResponse } from './types';

export const useListChatUsers = createQuery<
  ListChatUsersResponse,
  AxiosError,
  void
>({
  queryKey: ['chat', 'list-chat-users'],
  fetcher: async () => {
    return client({
      url: 'chat/list-chat-users/',
      method: 'GET',
    })
      .then((response) => {
        return response.data;
      })
      .catch((error) => {
        throw error;
      });
  },
});
