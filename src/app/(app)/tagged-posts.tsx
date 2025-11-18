import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  TouchableOpacity,
  View,
} from 'react-native';

import { useGetTaggedPosts, useRemoveTaggedUser } from '@/api/profile';
import type { TaggedPost } from '@/api/profile/types';
import { HashtagText } from '@/components/hashtag-text';
import { FocusAwareStatusBar, Header, Image, Text } from '@/components/ui';
import { colors } from '@/components/ui';

const { width: screenWidth } = Dimensions.get('window');

type TaggedPostItemProps = {
  post: TaggedPost;
  index: number;
  onPostPress: (post: TaggedPost, index: number) => void;
};

type SinglePostViewProps = {
  post: TaggedPost;
  onBack: () => void;
  onRemoveTag: (taggedUserId: number) => void;
  showRemoveTagOption: boolean;
};

function SinglePostView({
  post,
  onRemoveTag,
  showRemoveTagOption,
}: SinglePostViewProps) {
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

  const handleRemoveTag = () => {
    // Find the current user's tagged user record from the post media
    const currentUserTag = post.media[0]?.tagged_users?.find(
      (taggedUser) => taggedUser.tag_user
    );

    if (currentUserTag) {
      // Pass the post_media ID to the API
      onRemoveTag(currentUserTag.post_media);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <View style={{ height: '70%' }}>
        <Image
          source={{
            uri: post.media[0]?.thumbnail || post.media[0]?.file,
          }}
          style={{
            width: '100%',
            height: '100%',
          }}
          contentFit="fill"
        />

        {/* Remove Tag Button - positioned at top right, only shown when option is enabled */}
        {showRemoveTagOption && (
          <View className="absolute -top-4 right-6 rounded-lg bg-background p-1">
            <TouchableOpacity
              className="flex-row items-center rounded-lg border bg-white/10 px-6 py-3"
              onPress={handleRemoveTag}
              activeOpacity={0.8}
            >
              <View className="mr-2 size-4 items-center justify-center rounded-full border border-white">
                <AntDesign name="minus" size={10} color="white" />
              </View>
              <Text className="font-metropolis-medium text-base text-white">
                Remove Tag
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* View Count - positioned at bottom left */}
        {isVideo && (
          <View className="absolute bottom-6 left-6">
            <View className="flex-row items-center">
              <AntDesign name="play" size={16} color="white" />
              <Text className="ml-2 font-metropolis-medium text-sm text-white">
                {formatViewCount(viewCount)}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Caption with hashtag support - positioned at bottom */}
      {post.caption && (
        <View className="absolute inset-x-0 bottom-0 bg-black/50 p-4">
          <HashtagText
            text={post.caption}
            style={{
              color: 'white',
              fontSize: 14,
              lineHeight: 20,
            }}
            numberOfLines={3}
          />
        </View>
      )}
    </View>
  );
}

function TaggedPostItem({ post, index, onPostPress }: TaggedPostItemProps) {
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

      {/* Pinned indicator */}
      {post.is_pinned && (
        <View className="absolute right-1 top-1 rounded-full bg-black/50 p-1">
          <AntDesign
            name="pushpin"
            size={12}
            color="white"
            style={{
              transform: [{ rotate: '90deg' }],
            }}
          />
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function TaggedPosts() {
  const [selectedPost, setSelectedPost] = useState<TaggedPost | null>(null);
  const [showRemoveTagOption, setShowRemoveTagOption] = useState(false);
  const queryClient = useQueryClient();

  // Fetch tagged posts
  const { data: taggedPostsData, isLoading, isError } = useGetTaggedPosts();
  const removeTaggedUserMutation = useRemoveTaggedUser();

  const taggedPosts = taggedPostsData?.data || [];

  const handlePostPress = (post: TaggedPost, _index: number) => {
    setSelectedPost(post);
  };

  const handleBackToGrid = () => {
    setSelectedPost(null);
    setShowRemoveTagOption(false);
  };

  const handleRemoveTag = async (postMediaId: number) => {
    try {
      console.log('Removing tag for post media ID:', postMediaId);
      const data = await removeTaggedUserMutation.mutateAsync({
        taggedUserId: postMediaId,
      });

      console.log('Successfully removed tag:', data);

      // Invalidate and refetch tagged posts
      queryClient.invalidateQueries({
        queryKey: ['profile', 'tagged-posts'],
      });

      // Go back to grid view
      setSelectedPost(null);
    } catch (error) {
      console.log('Failed to remove tagged user:', error);
    }
  };

  // 3-dot menu component - only show in full view mode
  const renderOptionsButton = () => {
    if (!selectedPost) return null;

    return (
      <Pressable
        onPress={() => {
          setShowRemoveTagOption(!showRemoveTagOption);
        }}
      >
        <MaterialCommunityIcons
          name="dots-horizontal-circle-outline"
          size={30}
          color={colors.white}
        />
      </Pressable>
    );
  };

  const renderPostItem = ({
    item,
    index,
  }: {
    item: TaggedPost;
    index: number;
  }) => (
    <TaggedPostItem post={item} index={index} onPostPress={handlePostPress} />
  );

  // Show single post view if a post is selected
  if (selectedPost) {
    return (
      <>
        <FocusAwareStatusBar />
        <Header
          title="Tagged Posts"
          rightContent={renderOptionsButton()}
          onBackPress={handleBackToGrid}
        />
        <SinglePostView
          post={selectedPost}
          onBack={handleBackToGrid}
          onRemoveTag={handleRemoveTag}
          showRemoveTagOption={showRemoveTagOption}
        />
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <FocusAwareStatusBar />
        <Header title="Tagged Posts" rightContent={renderOptionsButton()} />
        <View className="flex-1 items-center justify-center bg-background">
          <ActivityIndicator size="large" color={colors.purple} />
          <Text className="mt-4 font-metropolis-medium text-white">
            Loading tagged posts...
          </Text>
        </View>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <FocusAwareStatusBar />
        <Header title="Tagged Posts" rightContent={renderOptionsButton()} />
        <View className="flex-1 items-center justify-center bg-background px-6">
          <Text className="font-metropolis-medium text-lg text-white">
            Failed to load tagged posts
          </Text>
          <Text className="mt-2 text-center text-sm text-white/60">
            Please try again later
          </Text>
        </View>
      </>
    );
  }

  if (taggedPosts.length === 0) {
    return (
      <>
        <FocusAwareStatusBar />
        <Header title="Tagged Posts" rightContent={renderOptionsButton()} />
        <View className="flex-1 items-center justify-center bg-background px-6">
          <Text className="font-metropolis-medium text-lg text-white">
            No tagged posts yet
          </Text>
          <Text className="mt-2 text-center text-sm text-white/60">
            Posts you're tagged in will appear here
          </Text>
        </View>
      </>
    );
  }

  return (
    <>
      <FocusAwareStatusBar />
      <Header title="Tagged Posts" rightContent={renderOptionsButton()} />
      <View className="flex-1 bg-background">
        <FlatList
          data={taggedPosts}
          renderItem={renderPostItem}
          numColumns={3}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 2 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </>
  );
}
