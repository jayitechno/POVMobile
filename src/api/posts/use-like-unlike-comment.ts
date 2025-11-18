import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';

type Response = {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    liked: boolean;
    total_likes: number;
  };
};

type Variables = {
  commentId: number;
};

export const useLikeUnlikeComment = createMutation<
  Response,
  Variables,
  AxiosError
>({
  mutationFn: ({ commentId }) => {
    return client
      .post(`post/comment-like/${commentId}/`)
      .then((response) => response.data)
      .catch((err) => {
        throw err;
      });
  },
});
