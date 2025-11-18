import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';

// Request types
export type LoginRequest = {
  email_username_phone_number: string;
  password: string;
};

// Response types
export type LoginUser = {
  user_id: number;
  email: string;
  name: string;
  username: string;
  is_email_verify: boolean;
  is_active: boolean;
  phone_number: string | null;
  country_code: string | null;
  is_phone_number_verified: boolean;
  access_token: string;
  refresh_token: string;
  session_key: string;
};

export type LoginResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: LoginUser;
};

type Variables = LoginRequest;
type Response = LoginResponse;

export const useLogin = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) => {
    return client({
      url: 'users/login/',
      method: 'POST',
      data: {
        email_username_phone_number: variables.email_username_phone_number,
        password: variables.password,
      },
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  },
});
