import { AntDesign } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
  View,
} from 'react-native';

import { useGetCurrentUserPosts } from '@/api/profile';
import { colors, Image, List, Text } from '@/components/ui';

type PostsTabProps = {
  userId: number;
  onPostPress?: (post: any, index: number) => void;
};

export function PostsTab({ userId, onPostPress }: PostsTabProps) {
  const { data: postsData, isLoading } = useGetCurrentUserPosts({
    variables: { userId, tab: 'post' },
    enabled: !!userId,
  });

  const posts = postsData?.data?.results || [];

  if (isLoading) {
    return (
      <View className="min-h-[300px] items-center justify-center">
        <ActivityIndicator size="large" color={colors.purple} />
      </View>
    );
  }

  if (posts.length === 0) {
    return (
      <View className="min-h-[300px] items-center justify-center">
        <Text className="font-metropolis-medium text-lg text-white">
          No posts yet
        </Text>
        <Text className="mt-2 text-center text-sm text-white/60">
          Share your first post to get started
        </Text>
      </View>
    );
  }

  const renderPostItem = ({ item, index }: { item: any; index: number }) => {
    const screenWidth = Dimensions.get('window').width;
    const spacing = 2;
    const itemSize = (screenWidth - spacing * 2) / 3;
    const itemHeight = itemSize * 1.4;

    return (
      <TouchableOpacity
        style={{
          width: itemSize,
          height: itemHeight,
          marginRight: (index + 1) % 3 === 0 ? 0 : spacing,
          marginBottom: spacing,
        }}
        onPress={() => onPostPress?.(item, index)}
      >
        <Image
          source={{
            uri: item.media[0]?.thumbnail || item.media[0]?.file,
          }}
          className="size-full"
          contentFit="cover"
        />
        {item?.is_pinned && (
          <View className="absolute right-1 top-1 rounded-full bg-black/50 p-2">
            <AntDesign
              name="pushpin"
              size={16}
              color="white"
              style={{
                transform: [{ rotate: '90deg' }],
              }}
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <List
      data={posts}
      renderItem={renderPostItem}
      numColumns={3}
      scrollEnabled={false}
      estimatedItemSize={100}
    />
  );
}
