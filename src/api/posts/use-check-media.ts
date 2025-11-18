import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type {
  CheckMediaRequest,
  CheckMediaResponse,
  ReactNativeFile,
} from './types';

// Helper function to ensure file URI has the proper format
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

export const useCheckMedia = createMutation<
  CheckMediaResponse,
  CheckMediaRequest,
  AxiosError
>({
  mutationFn: async (variables) => {
    const formData = new FormData();

    // Add the media file - handle React Native file object
    if (variables.files) {
      if (typeof variables.files === 'string') {
        formData.append('files', variables.files);
      } else if (variables.files instanceof File) {
        formData.append('files', variables.files);
      } else {
        const mediaFile = { ...variables.files } as ReactNativeFile;

        if (mediaFile.uri) {
          mediaFile.uri = ensureFileProtocol(mediaFile.uri);
        }

        formData.append('files', mediaFile as any);
      }
    }

    return client({
      url: 'post/check-media-api/',
      method: 'POST',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      // Add upload progress tracking
      onUploadProgress: (progressEvent) => {
        if (variables.onUploadProgress) {
          const total = progressEvent.total || progressEvent.loaded;
          const progress = Math.min(
            100,
            Math.round((progressEvent.loaded * 100) / total)
          );
          variables.onUploadProgress(progress);
        }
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
