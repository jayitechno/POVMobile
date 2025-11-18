import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';

// Request types
export type ResendOtpRequest = {
  user_id: number;
};

// Response types
export type ResendOtpUser = {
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

export type ResendOtpResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: ResendOtpUser;
};

type Variables = ResendOtpRequest;
type Response = ResendOtpResponse;

export const useResendOtp = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) => {
    return client({
      url: 'users/resend-otp/',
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
