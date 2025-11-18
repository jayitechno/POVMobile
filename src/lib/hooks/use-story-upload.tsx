import { useEffect, useState } from 'react';

import { useUploadMedia } from '@/api/story';
import { showErrorMessage } from '@/components/ui';

// Hook for uploading multiple stories
export function useMultipleStoryUpload(mediaUris: string[]) {
  const [uploadedMediaUrls, setUploadedMediaUrls] = useState<string[]>([]);
  const [storyIds, setStoryIds] = useState<number[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [hasError, setHasError] = useState(false);
  const uploadMediaMutation = useUploadMedia();

  useEffect(() => {
    if (
      mediaUris.length > 0 &&
      uploadedMediaUrls.length === 0 &&
      !isUploading &&
      !hasError
    ) {
      setIsUploading(true);
      setUploadProgress(0);
      setHasError(false);

      const uploadPromises = mediaUris.map(async (mediaUri, index) => {
        // Determine if this is a video based on file extension
        const isVideo =
          mediaUri.toLowerCase().includes('.mp4') ||
          mediaUri.toLowerCase().includes('video');
        const ext = isVideo ? 'mp4' : 'jpg';
        const type = isVideo ? 'video/mp4' : 'image/jpeg';

        const mediaFile = {
          uri: mediaUri,
          type,
          name: `story_${index}.${ext}`,
        } as any;

        try {
          const response = await uploadMediaMutation.mutateAsync({
            media: mediaFile,
          });
          if (response.data && response.data.length > 0) {
            setUploadProgress((prev) => prev + 1 / mediaUris.length);
            return {
              url: response.data[0].media,
              id: response.data[0].id,
            };
          }
          return null;
        } catch (error: any) {
          showErrorMessage(error?.response?.data?.message);
          return null;
        }
      });

      Promise.all(uploadPromises)
        .then((results) => {
          const validResults = results.filter((result) => result !== null);
          if (validResults.length === 0) {
            setHasError(true);
          } else {
            setUploadedMediaUrls(validResults.map((result) => result!.url));
            setStoryIds(validResults.map((result) => result!.id));
          }
        })
        .catch((error) => {
          setHasError(true);
          console.log('Multiple upload failed:', error);
        })
        .finally(() => {
          setIsUploading(false);
          setUploadProgress(1);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaUris]);

  return {
    uploadedMediaUrls,
    storyIds,
    isLoading: isUploading,
    uploadProgress,
    hasError,
    retry: () => {
      setHasError(false);
      setUploadedMediaUrls([]);
      setStoryIds([]);
      setUploadProgress(0);
    },
  };
}
