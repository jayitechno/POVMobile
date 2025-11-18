import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { Alert, Pressable, Share, StyleSheet } from 'react-native';

import { useDeletePost, usePinUnpinPost } from '@/api/profile';
import type { CurrentUserPost } from '@/api/profile/types';
import { colors, Modal, Text, View } from '@/components/ui';

type OptionsModalProps = {
  modalRef: React.RefObject<any>;
  post: CurrentUserPost | null;
};

export function OptionsModal({ modalRef, post }: OptionsModalProps) {
  const queryClient = useQueryClient();
  const deletePostMutation = useDeletePost();
  const pinUnpinMutation = usePinUnpinPost();

  const handleShare = () => {
    if (post) {
      Share.share({
        message: `Check out this post: ${post.caption}`,
      });
    }
  };

  const handleDelete = () => {
    if (!post) return;

    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const data = await deletePostMutation.mutateAsync({
                postId: post.id,
              });

              console.log(`Successfully deleted post ${post.id}:`, data);

              // Invalidate and refetch to ensure data consistency
              queryClient.invalidateQueries({
                queryKey: ['profile', 'current-user-posts'],
              });

              modalRef.current?.close();
            } catch (error) {
              console.log(error);
            }
          },
        },
      ]
    );
  };

  const handlePin = async () => {
    if (!post) return;

    const action = post.is_pinned ? 'unpin' : 'pin';
    const newPinStatus = !post.is_pinned;

    try {
      const data = await pinUnpinMutation.mutateAsync({
        postId: post.id,
        data: { is_pinned: newPinStatus },
      });

      console.log(`Successfully ${action}ned post ${post.id}:`, data);

      // Invalidate and refetch to ensure data consistency
      queryClient.invalidateQueries({
        queryKey: ['profile', 'current-user-posts'],
      });

      modalRef.current?.close();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Modal
      ref={modalRef}
      snapPoints={['20%']}
      backgroundStyle={styles.modalBackground}
      handleIndicatorStyle={styles.handleIndicator}
    >
      <View className="flex-1 px-6">
        <View className="flex-1 flex-row items-center justify-around space-x-12">
          <View className="items-center">
            <Pressable
              className="mb-3 size-16 items-center justify-center rounded-full bg-actionButton"
              onPress={handleDelete}
            >
              <MaterialCommunityIcons
                name="delete-outline"
                size={26}
                color={colors.white}
              />
            </Pressable>
            <Text className="font-metropolis-regular text-white">Delete</Text>
          </View>

          <View className="items-center">
            <Pressable
              className="mb-3 size-16 items-center justify-center rounded-full bg-actionButton"
              onPress={handleShare}
            >
              <MaterialCommunityIcons
                name="share-outline"
                size={32}
                color={colors.white}
              />
            </Pressable>
            <Text className="font-metropolis-regular text-white">Share</Text>
          </View>

          <View className="items-center">
            <Pressable
              className="mb-3 size-16 items-center justify-center rounded-full bg-actionButton"
              onPress={handlePin}
              disabled={pinUnpinMutation.isPending}
            >
              {pinUnpinMutation.isPending ? (
                <View className="size-6 items-center justify-center">
                  <Text className="text-xs text-white">...</Text>
                </View>
              ) : (
                <AntDesign
                  name="pushpino"
                  size={24}
                  color={colors.white}
                  style={{
                    transform: [{ rotate: '90deg' }],
                  }}
                />
              )}
            </Pressable>
            <Text className="font-metropolis-regular text-white">
              {pinUnpinMutation.isPending
                ? 'Loading...'
                : post?.is_pinned
                  ? 'Unpin Post'
                  : 'Pin Post'}
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackground: {
    backgroundColor: colors.tabBarColor,
  },
  handleIndicator: {
    backgroundColor: 'transparent',
  },
});
