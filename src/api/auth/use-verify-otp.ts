import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';

// Request types
export type VerifyOtpRequest = {
  user_id: number;
  otp: number;
};

// Response types
export type VerifyOtpUser = {
  user_id: number;
  name: string;
  username: string;
  email: string;
  is_email_verify: boolean;
  is_phone_number_verified: boolean;
  phone_number: string | null;
  country_code: string | null;
  is_active: boolean;
  access_token: string;
  refresh_token: string;
  session_key: string;
};

export type VerifyOtpResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: VerifyOtpUser;
};

type Variables = VerifyOtpRequest;
type Response = VerifyOtpResponse;

export const useVerifyOtp = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) => {
    return client({
      url: 'users/verify-otp/',
      method: 'POST',
      data: variables,
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  },
});
