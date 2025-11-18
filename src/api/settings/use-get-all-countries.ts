import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { GetAllCountriesResponse } from './types';

type Variables = void;
type Response = GetAllCountriesResponse;

export const useGetAllCountries = createQuery<Response, Variables, AxiosError>({
  queryKey: ['settings', 'all-countries'],
  fetcher: () => {
    return client.get('pov/get-all-countries').then((response) => {
      return response.data;
    });
  },
});
