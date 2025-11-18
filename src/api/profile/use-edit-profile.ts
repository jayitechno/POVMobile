import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { EditProfileRequest, EditProfileResponse } from './types';

type Variables = EditProfileRequest;
type Response = EditProfileResponse;

export const useEditProfile = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) => {
    // Create FormData for file upload
    const formData = new FormData();

    // Append all fields to FormData if they exist
    if (variables.name) {
      formData.append('name', variables.name);
    }
    if (variables.username) {
      formData.append('username', variables.username);
    }
    if (variables.bio) {
      formData.append('bio', variables.bio);
    }
    if (variables.website_link) {
      formData.append('website_link', variables.website_link);
    }
    if (variables.profile_image) {
      formData.append('profile_image', variables.profile_image);
    }

    return client({
      url: 'profile/edit-user-profile/',
      method: 'PUT',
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
