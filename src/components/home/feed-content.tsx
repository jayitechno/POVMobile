import React from 'react';

import { Image, Text, View } from '@/components/ui';
import { verified } from '@/lib/images';

type FeedData = {
  id: string;
  videoUri: string;
  userAvatar: string;
  username: string;
  userId: number;
  caption: string;
  likes: number;
  comments: number;
  hashtags: string[];
  isVerified?: boolean;
  name?: string; // Add name field
};

type Props = {
  feed: FeedData;
};

export function FeedContent({ feed }: Props) {
  const bottomSpacing = 25;

  return (
    <View
      className="absolute left-4 right-20"
      style={{ bottom: bottomSpacing }}
    >
      <View
        className="rounded-lg pr-3"
        style={{
          marginBottom: feed.caption && feed.caption.trim() ? 0 : 0,
        }}
      >
        <View className="flex-row items-center">
          <Text className="mr-1 font-metropolis-semibold text-white">
            @{feed.username}
          </Text>
          {feed.isVerified && (
            <Image source={verified} className="size-5" contentFit="contain" />
          )}
        </View>
        {feed.caption && feed.caption.trim() && (
          <Text className="text-sm text-white" numberOfLines={2}>
            {feed.caption}
          </Text>
        )}
      </View>
    </View>
  );
}
