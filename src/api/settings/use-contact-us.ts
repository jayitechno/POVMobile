import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type { ContactUsRequest, ContactUsResponse } from './types';

type Variables = ContactUsRequest;
type Response = ContactUsResponse;

export const useContactUs = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) => {
    return client({
      url: 'pov/contact-us',
      method: 'POST',
      data: variables,
    })
      .then((response) => {
        return response.data;
      })
      .catch((error) => {
        throw error;
      });
  },
});
