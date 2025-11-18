import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';

// Request types
export type SignupRequest = {
  name: string;
  username: string;
  password: string;
  confirm_password: string;
  profile_image?: File | string;
  is_terms_and_condition_accepted: boolean;
  email: string;
};

// Response types
export type SignupUser = {
  user_id: number;
  name: string;
  username: string;
  email: string;
  is_email_verify: boolean;
  is_terms_and_condition_accepted: boolean;
  profile_image: string;
  phone_number: string | null;
  country_code: string | null;
  is_phone_number_verified: boolean;
};

export type SignupResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: SignupUser;
};

type Variables = SignupRequest;
type Response = SignupResponse;

export const useSignup = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) => {
    // Create FormData for file upload
    const formData = new FormData();

    // Append all fields to FormData
    formData.append('name', variables.name);
    formData.append('username', variables.username);
    formData.append('password', variables.password);
    formData.append('confirm_password', variables.confirm_password);
    formData.append('email', variables.email);
    formData.append(
      'is_terms_and_condition_accepted',
      variables.is_terms_and_condition_accepted.toString()
    );

    // Append profile image if provided
    if (variables.profile_image) {
      formData.append('profile_image', variables.profile_image);
    }

    return client({
      url: 'users/signup/',
      method: 'POST',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  },
});
