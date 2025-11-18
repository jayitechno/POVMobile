import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type {
  RequestVerificationRequest,
  RequestVerificationResponse,
} from './types';

type ReactNativeFile = {
  uri: string;
  type: string;
  name: string;
};

function ensureFileProtocol(uri: string): string {
  if (
    !uri.startsWith('file://') &&
    !uri.startsWith('http://') &&
    !uri.startsWith('https://')
  ) {
    return `file://${uri}`;
  }

  return uri;
}

type Variables = RequestVerificationRequest;
type Response = RequestVerificationResponse;

export const useRequestVerification = createMutation<
  Response,
  Variables,
  AxiosError
>({
  mutationFn: async (variables) => {
    const formData = new FormData();

    // Append text fields
    formData.append('name', variables.name);
    formData.append('username', variables.username);
    formData.append('email', variables.email);
    formData.append('country', variables.country);
    formData.append('document_type', variables.document_type);
    formData.append('category', variables.category);

    // Handle document file upload
    if (variables.document_file) {
      if (typeof variables.document_file === 'string') {
        formData.append('document_file', variables.document_file);
      } else if (variables.document_file instanceof File) {
        formData.append('document_file', variables.document_file);
      } else {
        // Handle React Native file object
        const file = { ...variables.document_file } as ReactNativeFile;

        if (file.uri) {
          file.uri = ensureFileProtocol(file.uri);
        }

        formData.append('document_file', file as any);
      }
    }

    return client({
      url: 'pov/request-verification/submit/',
      method: 'POST',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
      .then((response) => {
        return response.data;
      })
      .catch((error) => {
        throw error;
      });
  },
});
