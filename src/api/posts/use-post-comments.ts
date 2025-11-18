import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { CommentsResponse } from './types';

type Response = CommentsResponse;
type Variables = {
  postId: number;
};

export const usePostComments = createQuery<Response, Variables, AxiosError>({
  queryKey: ['post', 'comments'],
  fetcher: ({ postId }) => {
    return client
      .get(`post/comments/${postId}/`)
      .then((response) => response.data)
      .catch((err) => {
        throw err;
      });
  },
});
