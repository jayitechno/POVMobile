import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';

// Request types
export type ForgotPasswordRequest = {
  email_phone_number: string;
};

// Response types
export type ForgotPasswordUser = {
  user_id: number;
  name: string;
  username: string;
  email: string;
  is_email_verify: boolean;
  is_active: boolean;
  phone_number: string | null;
  country_code: string | null;
  is_phone_number_verified: boolean;
};

export type ForgotPasswordResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: ForgotPasswordUser;
};

type Variables = ForgotPasswordRequest;
type Response = ForgotPasswordResponse;

export const useForgotPassword = createMutation<
  Response,
  Variables,
  AxiosError
>({
  mutationFn: async (variables) => {
    return client({
      url: 'users/forgot-password/',
      method: 'POST',
      data: {
        email_phone_number: variables.email_phone_number,
      },
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  },
});
