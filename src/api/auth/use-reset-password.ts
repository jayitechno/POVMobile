import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';

// Request types
export type ResetPasswordRequest = {
  user_id: number;
  new_password: string;
  confirm_password: string;
};

// Response types
export type ResetPasswordUser = {
  user_id: number;
  name: string;
  email: string;
  username: string;
  is_email_verify: boolean;
  is_active: boolean;
  phone_number: string | null;
  country_code: string | null;
  is_phone_number_verified: boolean;
};

export type ResetPasswordResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: ResetPasswordUser;
};

type Variables = ResetPasswordRequest;
type Response = ResetPasswordResponse;

export const useResetPassword = createMutation<Response, Variables, AxiosError>(
  {
    mutationFn: async (variables) => {
      return client({
        url: 'users/reset-password/',
        method: 'POST',
        data: {
          user_id: variables.user_id,
          new_password: variables.new_password,
          confirm_password: variables.confirm_password,
        },
      })
        .then((response) => response.data)
        .catch((error) => {
          throw error;
        });
    },
  }
);
