import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, Share } from 'react-native';

import { colors, Image, Text, useModal, View } from '@/components/ui';
import { dummyImage } from '@/lib/images';

import { ActionsModal } from './actions-modal';
import { CommentsModal } from './comments-modal';
import { useLikePost } from './use-like-post';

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
  isLiked: boolean;
};

type Props = {
  feed: FeedData;
};

export function FeedActions({ feed }: Props) {
  const bottomSpacing = 25;
  const { ref: commentsModalRef, present: presentCommentsModal } = useModal();
  const { ref: actionsModalRef, present: presentActionsModal } = useModal();
  const { handleLikePress } = useLikePost();

  const handleCommentPress = () => presentCommentsModal();
  const handleActionsPress = () => presentActionsModal();

  return (
    <>
      <View
        className="absolute right-3 items-center"
        style={{ bottom: bottomSpacing }}
      >
        <View className="relative mb-6">
          <Pressable
            onPress={() =>
              router.push(`/(app)/user-profile?userId=${feed.userId}`)
            }
          >
            <Image
              source={feed.userAvatar ? { uri: feed.userAvatar } : dummyImage}
              className="size-12 rounded-full border-2 border-white"
              contentFit="cover"
            />
          </Pressable>
        </View>

        <View className="mb-3 items-center">
          <Pressable
            className="items-center"
            onPress={() => handleLikePress(feed)}
          >
            <View className="size-12 items-center justify-center">
              <Ionicons
                name="heart-sharp"
                size={38}
                color={feed.isLiked ? '#FF3040' : colors.white}
              />
            </View>
          </Pressable>
          {feed.likes > 0 && (
            <Text className="font-metropolis-semibold text-sm text-white">
              {feed.likes > 999
                ? `${Math.floor(feed.likes / 1000)}k`
                : feed.likes}
            </Text>
          )}
        </View>

        <View className="mb-3 items-center">
          <Pressable className="items-center" onPress={handleCommentPress}>
            <View className="size-12 items-center justify-center">
              <Ionicons
                name="chatbubble-ellipses"
                size={32}
                color={colors.white}
              />
            </View>
          </Pressable>
          {feed.comments > 0 && (
            <Text className="font-metropolis-semibold text-sm text-white">
              {feed.comments > 999
                ? `${Math.floor(feed.comments / 1000)}k`
                : feed.comments}
            </Text>
          )}
        </View>

        <View className="mb-3 items-center">
          <Pressable
            className="items-center"
            onPress={() => {
              Share.share({
                message: 'Hey check out this Post!' + `\n${feed.videoUri}`,
              });
            }}
          >
            <View className="size-12 items-center justify-center">
              <MaterialCommunityIcons
                name="share"
                size={38}
                color={colors.white}
              />
            </View>
            <Text className="font-metropolis-medium text-sm text-white">
              Share
            </Text>
          </Pressable>
        </View>

        <View className="items-center">
          <Pressable className="items-center" onPress={handleActionsPress}>
            <MaterialCommunityIcons
              name="dots-horizontal-circle-outline"
              size={32}
              color={colors.white}
            />
          </Pressable>
        </View>
      </View>

      <CommentsModal
        postId={parseInt(feed.id)}
        modalRef={commentsModalRef}
        commentsCount={feed.comments}
      />

      <ActionsModal modalRef={actionsModalRef} />
    </>
  );
}
