import { Feather, Octicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TouchableOpacity } from 'react-native';

import type { Comment } from '@/api/posts/types';
import { useLikeUnlikeComment } from '@/api/posts/use-like-unlike-comment';
import { colors, Image, Text, View } from '@/components/ui';
import { dummyImage } from '@/lib/images';

export function formatDate(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60)
  );

  if (diffInMinutes < 1) {
    return 'now';
  }

  return formatDistanceToNow(date, { addSuffix: false })
    .replace('about ', '')
    .replace('less than a minute', 'now')
    .replace(' minutes', 'm')
    .replace(' minute', 'm')
    .replace(' hours', 'h')
    .replace(' hour', 'h')
    .replace(' days', 'd')
    .replace(' day', 'd')
    .replace(' weeks', 'w')
    .replace(' week', 'w')
    .replace(' months', 'mo')
    .replace(' month', 'mo')
    .replace(' years', 'y')
    .replace(' year', 'y');
}

type ReplyItemProps = {
  reply: Comment;
  onReply?: (commentId: number, username: string) => void;
};

export function ReplyItem({ reply, onReply }: ReplyItemProps) {
  const [isLiked, setIsLiked] = useState(reply.is_comment_liked);
  const [likesCount, setLikesCount] = useState(reply.total_likes);

  const likeCommentMutation = useLikeUnlikeComment({
    onSuccess: (data) => {
      // Update with server response to ensure consistency
      setIsLiked(data.data.liked);
      setLikesCount(data.data.total_likes);
    },
    onError: (error) => {
      // Revert optimistic update on error
      setIsLiked(reply.is_comment_liked);
      setLikesCount(reply.total_likes);
      console.log('Error liking comment:', error);
    },
  });

  const handleLikePress = () => {
    if (!likeCommentMutation.isPending) {
      // Optimistic update - immediately update UI
      const newIsLiked = !isLiked;
      const newLikesCount = newIsLiked ? likesCount + 1 : likesCount - 1;

      setIsLiked(newIsLiked);
      setLikesCount(newLikesCount);

      // Then make the API call
      likeCommentMutation.mutate({ commentId: reply.id });
    }
  };

  return (
    <View className="flex-row ">
      <Image
        source={
          reply.user.profile_image
            ? { uri: reply.user.profile_image }
            : dummyImage
        }
        style={styles.commentAvatar}
        contentFit="cover"
      />
      <View className="flex-1 flex-row items-center">
        <View className="ml-3 flex-1">
          <View className="flex-row items-center">
            <Text className="font-metropolis-semibold text-base text-white">
              {reply.user.username}
            </Text>
            <Text className="ml-2 font-metropolis-regular text-xs text-white/50">
              {formatDate(reply.created_at)}
            </Text>
          </View>
          <Text className="mt-1 font-metropolis-regular text-base text-white">
            {reply.content}
          </Text>

          <Pressable
            className="mt-2"
            onPress={() => onReply?.(reply.id, reply.user.username)}
          >
            <Text className="font-metropolis-medium text-sm text-white/70">
              Reply
            </Text>
          </Pressable>
        </View>

        <View className="ml-2 items-center">
          <TouchableOpacity className="mt-1" onPress={handleLikePress}>
            <Octicons
              name={isLiked ? 'heart-fill' : 'heart'}
              size={16}
              color={isLiked ? colors.danger[500] : colors.gray_4}
            />
          </TouchableOpacity>
          {likesCount > 0 && (
            <Text className="mt-1 font-metropolis-regular text-xs text-white/70">
              {likesCount}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

type CommentItemProps = {
  item: Comment;
  onReply?: (commentId: number, username: string) => void;
};

export function CommentItem({ item, onReply }: CommentItemProps) {
  const [showReplies, setShowReplies] = useState(false);
  const [isLiked, setIsLiked] = useState(item.is_comment_liked);
  const [likesCount, setLikesCount] = useState(item.total_likes);

  const likeCommentMutation = useLikeUnlikeComment({
    onSuccess: (data) => {
      // Update with server response to ensure consistency
      setIsLiked(data.data.liked);
      setLikesCount(data.data.total_likes);
    },
    onError: (error) => {
      // Revert optimistic update on error
      setIsLiked(item.is_comment_liked);
      setLikesCount(item.total_likes);
      console.log('Error liking comment:', error);
    },
  });

  const handleLikePress = () => {
    if (!likeCommentMutation.isPending) {
      // Optimistic update - immediately update UI
      const newIsLiked = !isLiked;
      const newLikesCount = newIsLiked ? likesCount + 1 : likesCount - 1;

      setIsLiked(newIsLiked);
      setLikesCount(newLikesCount);

      // Then make the API call
      likeCommentMutation.mutate({ commentId: item.id });
    }
  };

  return (
    <View className="mb-8">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 flex-row ">
          <Image
            source={
              item.user.profile_image
                ? { uri: item.user.profile_image }
                : dummyImage
            }
            style={styles.commentAvatar}
            contentFit="cover"
          />
          <View className="ml-3 flex-1">
            <View className="flex-row items-center">
              <Text className="font-metropolis-semibold text-lg text-white">
                {item.user.username}
              </Text>
              <Text className="ml-2 font-metropolis-regular text-xs text-white/50">
                {formatDate(item.created_at)}
              </Text>
            </View>
            <Text className="font-metropolis-regular text-base text-white">
              {item.content}
            </Text>

            <Pressable
              className="mt-1"
              onPress={() => onReply?.(item.id, item.user.username)}
            >
              <Text className="font-metropolis-medium text-sm text-white/70">
                Reply
              </Text>
            </Pressable>

            {/* View Replies Button */}
            {item.replies && item.replies.length > 0 && (
              <Pressable
                onPress={() => setShowReplies(!showReplies)}
                className="mt-2 flex-row items-center"
              >
                <Text className="font-metropolis-medium text-sm text-white/70">
                  {showReplies ? 'Hide' : 'View'} replies
                </Text>
                <Feather
                  name="chevron-down"
                  size={16}
                  color={colors.gray_4}
                  style={styles.chevronIcon}
                />
              </Pressable>
            )}
          </View>
        </View>

        <View className="ml-2 items-center">
          <TouchableOpacity className="mt-1" onPress={handleLikePress}>
            <Octicons
              name={isLiked ? 'heart-fill' : 'heart'}
              size={16}
              color={isLiked ? colors.danger[500] : colors.gray_4}
            />
          </TouchableOpacity>
          {likesCount > 0 && (
            <Text className="mt-1 text-xs text-white">{likesCount}</Text>
          )}
        </View>
      </View>

      {item.replies && item.replies.length > 0 && showReplies && (
        <View className="ml-10 mt-4 gap-6">
          {item.replies.map((reply) => (
            <ReplyItem key={reply.id} reply={reply} onReply={onReply} />
          ))}
        </View>
      )}
    </View>
  );
}

export function EmptyComponent() {
  return (
    <View className="flex-1 items-center justify-center py-8">
      <Text className="font-metropolis-regular text-gray-500">
        No comments yet
      </Text>
    </View>
  );
}

export function LoadingComponent() {
  return (
    <View className="flex-1 items-center justify-center py-8">
      <Text className="font-metropolis-regular text-gray-500">
        Loading comments...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  commentAvatar: {
    top: 4,
    width: 44,
    height: 44,
    borderRadius: 22,
  },

  // Icon positioning
  chevronIcon: {
    top: 1,
    marginLeft: 2,
  },
});
