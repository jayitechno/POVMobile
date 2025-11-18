import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type {
  ReactNativeFile,
  UploadStoryRequest,
  UploadStoryResponse,
} from './types';

// Helper function to ensure file URI has the proper format
function ensureFileProtocol(uri: string): string {
  // If URI doesn't start with file:// and doesn't start with http(s), add file://
  if (
    !uri.startsWith('file://') &&
    !uri.startsWith('http://') &&
    !uri.startsWith('https://')
  ) {
    return `file://${uri}`;
  }
  return uri;
}

export const useUploadMedia = createMutation<
  UploadStoryResponse,
  UploadStoryRequest,
  AxiosError
>({
  mutationFn: async (variables) => {
    const formData = new FormData();

    // Determine if this is a video or image upload
    let isVideo = false;

    // Add the media file - handle React Native file object
    if (variables.media) {
      if (typeof variables.media === 'string') {
        // Handle string URL case
        formData.append('media', variables.media);
        isVideo =
          variables.media.endsWith('.mp4') || variables.media.includes('video');
      } else if (variables.media instanceof File) {
        // Handle web File object case
        formData.append('media', variables.media);
        isVideo = variables.media.type.includes('video');
      } else {
        // Handle React Native file object with uri, type, name
        const mediaFile = { ...variables.media } as ReactNativeFile;

        // Ensure the URI has the file:// prefix if needed
        if (mediaFile.uri) {
          mediaFile.uri = ensureFileProtocol(mediaFile.uri);
        }

        // Check if it's a video based on type or file extension
        isVideo = Boolean(
          (mediaFile.type && mediaFile.type.includes('video')) ||
            (mediaFile.uri && mediaFile.uri.toLowerCase().endsWith('.mp4'))
        );

        formData.append('media', mediaFile as any);
      }
    }

    // Add optional text fields
    if (variables.location) {
      formData.append('location', variables.location);
    }

    if (variables.tagged_users) {
      formData.append('tagged_users', variables.tagged_users);
    }

    if (variables.text_fields) {
      formData.append('text_fields', variables.text_fields);
    }

    if (variables.hashtags) {
      formData.append('hashtags', variables.hashtags);
    }

    // Add media type as a parameter to help the server determine the type
    formData.append('media_type', isVideo ? 'video' : 'image');

    // Use the correct endpoint based on the API documentation
    const endpoint = 'story/upload-image/';

    return client({
      url: endpoint,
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
