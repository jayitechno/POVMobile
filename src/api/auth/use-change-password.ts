import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';

// Request types
export type ChangePasswordRequest = {
  old_password: string;
  new_password: string;
  confirm_password: string;
};

// Response types
export type ChangePasswordUser = {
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

export type ChangePasswordResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: ChangePasswordUser;
};

export type ChangePasswordErrorResponse = {
  success: boolean;
  message: string;
  status_code: number;
  errors?: {
    old_password?: string[];
    [key: string]: string[] | undefined;
  };
};

type Variables = ChangePasswordRequest;
type Response = ChangePasswordResponse;

export const useChangePassword = createMutation<
  Response,
  Variables,
  AxiosError
>({
  mutationFn: async (variables) => {
    return client({
      url: 'users/change-password/',
      method: 'POST',
      data: {
        old_password: variables.old_password,
        new_password: variables.new_password,
        confirm_password: variables.confirm_password,
      },
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  },
});
