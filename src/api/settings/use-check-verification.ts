import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { CheckVerificationResponse } from './types';

type Variables = void;
type Response = CheckVerificationResponse;

export const useCheckVerification = createQuery<
  Response,
  Variables,
  AxiosError
>({
  queryKey: ['settings', 'check-verification'],
  fetcher: () => {
    return client
      .get('pov/request-verification/check-request-verification/')
      .then((response) => {
        return response.data;
      });
  },
});
