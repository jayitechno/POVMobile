import { useInfiniteQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import { client } from '../common';
import type { AllUsersResponse } from './types';

type Response = AllUsersResponse;
type Variables = {
  search?: string;
};

// Helper function to extract cursor from URL
const extractCursorFromUrl = (url: string | null): string | undefined => {
  if (!url) return undefined;

  try {
    const urlObj = new URL(url);
    return urlObj.searchParams.get('cursor') || undefined;
  } catch {
    return undefined;
  }
};

export const useAllUsers = (variables?: Variables) => {
  return useInfiniteQuery<Response, AxiosError>({
    queryKey: ['story', 'all-users', variables],
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams();

      // Use pageParam (cursor) for pagination
      if (pageParam) {
        params.append('cursor', pageParam as string);
      }

      if (variables?.search) {
        params.append('search', variables.search);
      }

      const queryString = params.toString();
      const url = queryString
        ? `story/all-users/?${queryString}`
        : 'story/all-users/';

      return client.get(url).then((response) => response.data);
    },
    getNextPageParam: (lastPage) => {
      // Extract cursor from the next URL
      return extractCursorFromUrl(lastPage.next);
    },
    initialPageParam: null,
  });
};
