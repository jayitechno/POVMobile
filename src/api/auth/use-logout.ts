import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';

// Request types
export type LogoutRequest = {
  refresh_token: string;
  session_key: string;
};

// Response types
export type LogoutResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: null;
};

type Variables = LogoutRequest;
type Response = LogoutResponse;

export const useLogout = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) => {
    return client({
      url: 'users/logout/',
      method: 'POST',
      data: {
        refresh_token: variables.refresh_token,
        session_key: variables.session_key,
      },
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  },
});
