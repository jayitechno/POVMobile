import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { client } from '../common';
import type {
  UploadAttachmentRequest,
  UploadAttachmentResponse,
} from './types';

export const useUploadAttachment = createMutation<
  UploadAttachmentResponse,
  UploadAttachmentRequest,
  AxiosError
>({
  mutationFn: async (variables) => {
    const formData = new FormData();
    formData.append('room_id', variables.room_id.toString());
    formData.append('files', variables.files);

    return client({
      url: 'chat/upload-attachment',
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
