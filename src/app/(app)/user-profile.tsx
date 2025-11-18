import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { queryClient } from '@/api';
import { useCreateRoom } from '@/api/chat';
import {
  useFollowUnfollowUser,
  useGetParticularUserProfile,
} from '@/api/profile';
import {
  HighlightsSection,
  PostsTab,
  StarredTab,
  VideosTab,
} from '@/components/profile';
import {
  colors,
  CustomTabView,
  FocusAwareStatusBar,
  Image,
  Text,
} from '@/components/ui';
import { Button } from '@/components/ui/button';
import {
  dummyImage,
  images,
  profileScreenBackground,
  starred,
  verified,
  videos,
} from '@/lib/images';

// Memoized core UI components

const UserBasicInfo = React.memo(({ user }: { user?: any }) => (
  <>
    <View className="flex-row items-center">
      <TouchableOpacity onPress={() => router.back()}>
        <View className="size-12 items-center justify-center rounded-2xl border border-headerBackBorder">
          <Ionicons name="chevron-back" size={24} color={colors.gray_6} />
        </View>
      </TouchableOpacity>
    </View>

    <View className="mb-4 items-center">
      <Image
        source={user?.profile_image ? { uri: user.profile_image } : dummyImage}
        className="size-24 rounded-full"
        contentFit="cover"
      />
    </View>

    <View className="items-center">
      <View className="flex-row items-center gap-2">
        <Text className="font-metropolis-bold text-xl text-white">
          {user?.name}
        </Text>
        <Image source={verified} className="size-6" />
      </View>
    </View>

    <View className="mb-4 items-center">
      <Text className="font-metropolis-medium text-base text-white/80">
        @{user?.username}
      </Text>
    </View>

    {user?.bio && (
      <View className="mb-6 items-center">
        <Text className="text-center text-base leading-6 text-white/70">
          {user?.bio}
        </Text>
      </View>
    )}
  </>
));

const UserStats = React.memo(({ user }: { user?: any }) => (
  <View className="mb-6 flex-row items-center justify-center gap-12">
    <TouchableOpacity
      className="items-center"
      onPress={() =>
        router.push({
          pathname: '/(app)/user-details',
          params: { userId: user?.id, initialTab: 'following' },
        })
      }
    >
      <Text className="font-metropolis-semibold text-xl text-white">
        {user?.following_count || 0}
      </Text>
      <Text className="text-sm text-white/70">Following</Text>
    </TouchableOpacity>
    <TouchableOpacity
      className="items-center"
      onPress={() =>
        router.push({
          pathname: '/(app)/user-details',
          params: { userId: user?.id, initialTab: 'followers' },
        })
      }
    >
      <Text className="font-metropolis-semibold text-xl text-white">
        {user?.follower_count || 0}
      </Text>
      <Text className="text-sm text-white/70">Followers</Text>
    </TouchableOpacity>
  </View>
));

type UserActionButtonsProps = {
  user?: any;
  onFollowPress: () => void;
  isFollowLoading?: boolean;
  onMessagePress: () => void;
  isMessageLoading?: boolean;
};

const UserActionButtons = React.memo(
  ({
    user,
    onFollowPress,
    isFollowLoading,
    onMessagePress,
    isMessageLoading,
  }: UserActionButtonsProps) => {
    const isUserFollowing = user?.is_follow || false;

    return (
      <View className="mb-6 flex-row items-center justify-center gap-4 px-12">
        <TouchableOpacity
          className="h-12 flex-1 items-center justify-center rounded-lg border-2 border-white/30 bg-white/10 px-6"
          onPress={onMessagePress}
          disabled={isMessageLoading}
        >
          {isMessageLoading ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Text className="text-center font-metropolis-medium text-base text-white">
              Message
            </Text>
          )}
        </TouchableOpacity>

        <Button
          label={isUserFollowing ? 'Unfollow' : 'Follow'}
          onPress={onFollowPress}
          className="my-0 h-12 flex-1 rounded-lg px-6"
          textClassName="text-base"
          loading={isFollowLoading}
          disabled={isFollowLoading}
        />
      </View>
    );
  }
);

const UserProfileTabs = React.memo(({ userId }: { userId: number }) => {
  const handlePostPress = (post: any) => {
    router.push({
      pathname: '/(app)/posts',
      params: { postId: post.id, userId: userId },
    });
  };

  const handleVideoPress = (video: any, _index: number) => {
    router.push({
      pathname: '/(app)/videos',
      params: { videoId: video.id, userId: userId },
    });
  };

  const handleStarredPostPress = (post: any, index: number) => {
    console.log('Starred post pressed:', post, index);
  };

  const tabs = [
    {
      name: 'Posts',
      icon: images,
      component: () => (
        <PostsTab userId={userId} onPostPress={handlePostPress} />
      ),
    },
    {
      name: 'Videos',
      icon: videos,
      component: () => (
        <VideosTab userId={userId} onVideoPress={handleVideoPress} />
      ),
    },
    {
      name: 'Saved',
      icon: starred,
      component: () => (
        <StarredTab onStarredPostPress={handleStarredPostPress} />
      ),
    },
  ];

  return <CustomTabView tabs={tabs} />;
});

export default function UserProfile() {
  const { top } = useSafeAreaInsets();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const {
    data: userProfile,
    isLoading,
    refetch,
  } = useGetParticularUserProfile({
    variables: { userId: parseInt(userId || '0') },
    enabled: !!userId,
  });

  const followUnfollowMutation = useFollowUnfollowUser();
  const createRoomMutation = useCreateRoom();

  const user = userProfile?.data?.data;

  const handleFollowPress = React.useCallback(async () => {
    if (!user?.id) return;

    const option = user.is_follow ? 'unfollow' : 'follow';

    try {
      await followUnfollowMutation.mutateAsync({ userId: user.id, option });
      queryClient.invalidateQueries({ queryKey: ['profile', 'my-profile'] });
      refetch();
    } catch (error) {
      console.error('Error following/unfollowing user:', error);
    }
  }, [user, followUnfollowMutation, refetch]);

  const handleMessagePress = React.useCallback(async () => {
    if (!user?.id) return;

    try {
      const response = await createRoomMutation.mutateAsync({
        other_user_id: user.id,
      });

      if (response?.data?.room_id) {
        router.push({
          pathname: '/(app)/chat-room',
          params: {
            roomId: response.data.room_id.toString(),
            userId: user.id.toString(),
          },
        });
      }
    } catch (error) {
      console.error('Error creating chat room:', error);
    }
  }, [user, createRoomMutation]);

  if (isLoading) {
    return (
      <ImageBackground source={profileScreenBackground} className="flex-1">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.white} />
        </View>
      </ImageBackground>
    );
  }

  return (
    <>
      <FocusAwareStatusBar />
      <ImageBackground
        source={profileScreenBackground}
        className="flex-1"
        style={{ paddingTop: Platform.OS === 'android' ? top + 10 : top }}
      >
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View className="flex-1">
            <View className="px-6">
              <UserBasicInfo user={user} />
            </View>
            <UserStats user={user} />
            <UserActionButtons
              user={user}
              onFollowPress={handleFollowPress}
              isFollowLoading={followUnfollowMutation.isPending}
              onMessagePress={handleMessagePress}
              isMessageLoading={createRoomMutation.isPending}
            />
            <HighlightsSection
              highlights={user?.highlights || []}
              userId={parseInt(userId || '0')}
            />
            <UserProfileTabs userId={parseInt(userId || '0')} />
          </View>
        </ScrollView>
      </ImageBackground>
    </>
  );
}
