import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import { client } from '../common';
import type { GlobalSearchRequest, GlobalSearchResponse } from './types';

type Response = GlobalSearchResponse;
type Variables = GlobalSearchRequest;

export const useGlobalSearch = createQuery<Response, Variables, AxiosError>({
  queryKey: ['search', 'global'],
  fetcher: (variables) => {
    const { search } = variables;
    return client
      .get(`profile/search-user/profile/?search=${encodeURIComponent(search)}`)
      .then((response) => response.data);
  },
});

// Keep the old hook for backward compatibility
export const useSearchUser = useGlobalSearch;
