import { AntDesign } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, FlatList, TouchableOpacity, View } from 'react-native';

import type { SearchPost } from '@/api/search/types';
import { Image, Text } from '@/components/ui';

const { width: screenWidth } = Dimensions.get('window');

// Generic post type for grid display - extends SearchPost
type GridPost = SearchPost;

type HashtagGridItemProps = {
  post: GridPost;
  index: number;
  onPostPress: (post: GridPost, index: number) => void;
};

function HashtagGridItem({ post, index, onPostPress }: HashtagGridItemProps) {
  const spacing = 2;
  const itemSize = (screenWidth - spacing * 2) / 3;
  const itemHeight = itemSize * 1.4;

  const isVideo = post.media[0]?.media_type === 'video';
  const viewCount = post.total_likes + post.total_comments;

  const formatViewCount = (count: number): string => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(0)}K`;
    }
    return count.toString();
  };

  return (
    <TouchableOpacity
      style={{
        width: itemSize,
        height: itemHeight,
        marginRight: (index + 1) % 3 === 0 ? 0 : spacing,
        marginBottom: spacing,
      }}
      onPress={() => onPostPress(post, index)}
      activeOpacity={0.8}
    >
      <Image
        source={{
          uri: post.media[0]?.thumbnail || post.media[0]?.file,
        }}
        className="size-full"
        contentFit="cover"
      />

      {/* Video overlay with play icon and view count */}
      {isVideo && (
        <View className="absolute inset-x-0 bottom-0 bg-black/50 p-2">
          <View className="flex-row items-center justify-between">
            <AntDesign name="play" size={12} color="white" />
            <Text className="text-xs text-white">
              {formatViewCount(viewCount)}
            </Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

type HashtagGridProps = {
  posts: GridPost[];
  onPostPress: (post: GridPost, index: number) => void;
  isLoading?: boolean;
  emptyStateTitle?: string;
  emptyStateMessage?: string;
};

export function HashtagGrid({
  posts,
  onPostPress,
  isLoading = false,
  emptyStateTitle = 'No posts found',
  emptyStateMessage = 'Posts will appear here',
}: HashtagGridProps) {
  const renderPostItem = ({
    item,
    index,
  }: {
    item: GridPost;
    index: number;
  }) => <HashtagGridItem post={item} index={index} onPostPress={onPostPress} />;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text className="font-metropolis-medium text-lg text-white">
          Loading posts...
        </Text>
      </View>
    );
  }

  if (posts.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="font-metropolis-medium text-lg text-white">
          {emptyStateTitle}
        </Text>
        <Text className="mt-2 text-center text-sm text-white/60">
          {emptyStateMessage}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={posts}
        renderItem={renderPostItem}
        numColumns={3}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 2 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
