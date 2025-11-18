import { VideoView } from 'expo-video';
import * as React from 'react';
import type { DimensionValue } from 'react-native';

import { Image, View } from '@/components/ui';

type Props = {
  isVideo: boolean;
  player: any;
  uploadedMediaUrl: string | null;
  localMediaUri?: string;
  containerHeight?: DimensionValue;
};

export function MediaPreview({
  isVideo,
  player,
  uploadedMediaUrl,
  localMediaUri,
  containerHeight,
}: Props) {
  // If we have an uploaded URL, use that, otherwise fall back to local URI
  const mediaUrl = uploadedMediaUrl || localMediaUri;
  const previewHeight = containerHeight ?? '70%';

  if (!mediaUrl) return null;

  return (
    <View
      className="w-full items-center justify-center"
      style={{ height: previewHeight }}
    >
      {isVideo ? (
        player ? (
          <VideoView
            key={mediaUrl}
            player={player}
            style={{
              height: '100%',
              width: '100%',
            }}
            contentFit="contain"
            allowsFullscreen={false}
            allowsPictureInPicture={false}
            nativeControls={true}
          />
        ) : null
      ) : (
        <Image
          key={mediaUrl}
          source={{ uri: mediaUrl }}
          style={{ height: '100%', width: '100%' }}
          contentFit="contain"
        />
      )}
    </View>
  );
}
