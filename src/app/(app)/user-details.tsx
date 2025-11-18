import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import { queryClient } from '@/api';
import { useCreateRoom } from '@/api/chat';
import {
  type Follower,
  type Following,
  useFollowUnfollowUser,
  useGetFollowers,
  useGetFollowing,
  useGetParticularUserProfile,
  useGetProfile,
} from '@/api/profile';
import {
  colors,
  FocusAwareStatusBar,
  Header,
  Image,
  Input,
  Text,
} from '@/components/ui';
import { Button } from '@/components/ui/button';
import { dummyImage } from '@/lib/images';

type TabKey = 'following' | 'followers';

type UserItem = Follower | Following;

type UserItemProps = {
  user: UserItem;
  onFollowToggle: (userId: number) => void;
  isFollowing?: boolean;
  activeTab: string;
  isFollowLoading?: boolean;
  onMessagePress: (userId: number) => void;
  isMessageLoading?: boolean;
};

function UserItemComponent({
  user,
  onFollowToggle,
  isFollowing,
  activeTab,
  isFollowLoading,
  onMessagePress,
  isMessageLoading,
}: UserItemProps) {
  const { data: currentUserData } = useGetProfile();
  const currentUserId = currentUserData?.data?.data?.id;
  const isCurrentUser = currentUserId === user.id;

  // Determine button behavior based on tab and follow status
  const shouldShowMessage =
    activeTab === 'following' || (activeTab === 'followers' && isFollowing);

  return (
    <View className="flex-row items-center justify-between bg-background px-6 py-4">
      <TouchableOpacity
        className="flex-1 flex-row items-center"
        onPress={() => {
          if (isCurrentUser) {
            router.push('/(app)/(tabs)/profile');
          } else {
            router.push({
              pathname: '/(app)/user-profile',
              params: { userId: user.id },
            });
          }
        }}
      >
        <Image
          source={user.profile_image ? { uri: user.profile_image } : dummyImage}
          className="size-12 rounded-full"
          contentFit="cover"
        />
        <View className="ml-3 flex-1">
          <View className="flex-row items-center gap-1">
            <Text className="font-metropolis-semibold text-base text-white">
              {user.username}
            </Text>
          </View>
          <Text className="font-metropolis-regular text-sm text-gray_5">
            {user.name}
          </Text>
        </View>
      </TouchableOpacity>

      {!isCurrentUser &&
        (shouldShowMessage ? (
          <Button
            label="Message"
            onPress={() => onMessagePress(user.id)}
            className="my-0 h-10 w-28 rounded-md border border-white/20 bg-transparent"
            textClassName="text-base font-metropolis-regular text-white"
            loading={isMessageLoading}
            disabled={isMessageLoading}
          />
        ) : (
          <Button
            label="Follow"
            onPress={() => onFollowToggle(user.id)}
            className="my-0 h-10 w-28 rounded-md bg-[#3C2D42]"
            textClassName="text-base font-metropolis-regular text-purple"
            loading={isFollowLoading}
          />
        ))}
    </View>
  );
}

type TabButtonProps = {
  title: string;
  count: number;
  isActive: boolean;
  onPress: () => void;
};

function TabButton({ title, count, isActive, onPress }: TabButtonProps) {
  return (
    <TouchableOpacity
      style={[tabStyles.tabButton, isActive && tabStyles.activeTabButton]}
      onPress={onPress}
    >
      <Text
        style={[
          tabStyles.tabButtonText,
          isActive && tabStyles.activeTabButtonText,
        ]}
      >
        {title} ({count})
      </Text>
    </TouchableOpacity>
  );
}

export default function UserDetailsScreen() {
  const { userId, initialTab } = useLocalSearchParams<{
    userId?: string;
    initialTab?: string;
  }>();
  const resolvedInitialTab: TabKey =
    initialTab === 'followers' ? 'followers' : 'following';
  const [activeTab, setActiveTab] = useState<TabKey>(resolvedInitialTab);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setActiveTab(resolvedInitialTab);
  }, [resolvedInitialTab]);

  const userIdNumber = userId ? Number(userId) : 0;

  // Get current user data to determine if we're viewing current user or another user
  const { data: currentUserData } = useGetProfile();
  const currentUserId = currentUserData?.data?.data?.id;
  const isCurrentUser = currentUserId === userIdNumber;

  // Fetch appropriate user data based on whether it's current user or not
  const { data: particularUserData } = useGetParticularUserProfile({
    variables: { userId: userIdNumber },
    enabled: !!userIdNumber && !isCurrentUser,
  });

  // Use current user data if viewing own profile, otherwise use particular user data
  const userData = isCurrentUser ? currentUserData : particularUserData;
  const userProfile = userData?.data?.data;

  // API hooks
  const {
    data: followersData,
    isLoading: isLoadingFollowers,
    refetch: refetchFollowers,
  } = useGetFollowers({
    variables: { userId: userIdNumber },
    enabled: !!userIdNumber && activeTab === 'followers',
  });

  const {
    data: followingData,
    isLoading: isLoadingFollowing,
    refetch: refetchFollowing,
  } = useGetFollowing({
    variables: { userId: userIdNumber },
    enabled: !!userIdNumber && activeTab === 'following',
  });

  const followUnfollowMutation = useFollowUnfollowUser();
  const createRoomMutation = useCreateRoom();

  // Track following state locally for optimistic updates
  const [localFollowingState, setLocalFollowingState] = useState<
    Record<number, boolean>
  >({});

  // Track message loading state per user
  const [messageLoadingState, setMessageLoadingState] = useState<
    Record<number, boolean>
  >({});

  const handleFollowToggle = (targetUserId: number) => {
    const currentlyFollowing = localFollowingState[targetUserId] ?? false;
    const newFollowingState = !currentlyFollowing;

    // Optimistic update
    setLocalFollowingState((prev) => ({
      ...prev,
      [targetUserId]: newFollowingState,
    }));

    followUnfollowMutation.mutate(
      {
        userId: targetUserId,
        option: newFollowingState ? 'follow' : 'unfollow',
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: ['profile', 'my-profile'],
          });
          refetchFollowers();
          refetchFollowing();
        },
        onError: (error) => {
          // Revert optimistic update on error
          setLocalFollowingState((prev) => ({
            ...prev,
            [targetUserId]: currentlyFollowing,
          }));
          console.log('Follow/Unfollow error:', error?.response?.data);
        },
      }
    );
  };

  const handleMessagePress = React.useCallback(
    async (userId: number) => {
      console.log('📤 Creating chat room with user:', userId);

      // Set loading state for this specific user
      setMessageLoadingState((prev) => ({
        ...prev,
        [userId]: true,
      }));

      try {
        const response = await createRoomMutation.mutateAsync({
          other_user_id: userId,
        });

        console.log('✅ Chat room created:', response);

        if (response?.data?.room_id) {
          console.log('🚀 Navigating to chat room:', response.data.room_id);
          router.push({
            pathname: '/(app)/chat-room',
            params: {
              roomId: response.data.room_id.toString(),
              userId: userId.toString(),
            },
          });
        } else {
          console.log('❌ No room_id in response:', response);
        }
      } catch (error) {
        console.error('❌ Error creating chat room:', error);
      } finally {
        // Clear loading state for this specific user
        setMessageLoadingState((prev) => ({
          ...prev,
          [userId]: false,
        }));
      }
    },
    [createRoomMutation]
  );

  // Get current data based on active tab
  const currentUsers = useMemo(() => {
    if (activeTab === 'following') {
      return followingData?.data?.following || [];
    } else {
      return followersData?.data?.followers || [];
    }
  }, [activeTab, followingData, followersData]);

  // Filter users based on search query
  const filteredUsers = useMemo(() => {
    if (!searchQuery) return currentUsers;

    return currentUsers.filter(
      (user) =>
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [currentUsers, searchQuery]);

  // Loading state
  const isLoading =
    activeTab === 'following' ? isLoadingFollowing : isLoadingFollowers;

  const renderItem = ({ item }: { item: UserItem }) => (
    <UserItemComponent
      user={item}
      isFollowing={item.is_follow_back}
      onFollowToggle={handleFollowToggle}
      activeTab={activeTab}
      isFollowLoading={followUnfollowMutation.isPending}
      onMessagePress={handleMessagePress}
      isMessageLoading={messageLoadingState[item.id] || false}
    />
  );

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-background">
        <Header title={userProfile?.name || ''} />

        {/* Search Bar */}
        <View className="px-6 py-4">
          <Input
            placeholder="Search users"
            value={searchQuery}
            onChangeText={setSearchQuery}
            rightIcon={<Feather name="search" size={20} color="#9CA3AF" />}
            className="h-16 rounded-2xl border-2 border-white/10 bg-white/10 px-4 font-metropolis-regular text-white"
          />
        </View>

        {/* Tab Header */}
        <View className="flex-row border-b border-gray_2">
          <TabButton
            title="Following"
            count={userProfile?.following_count || 0}
            isActive={activeTab === 'following'}
            onPress={() => setActiveTab('following')}
          />
          <TabButton
            title="Followers"
            count={userProfile?.follower_count || 0}
            isActive={activeTab === 'followers'}
            onPress={() => setActiveTab('followers')}
          />
        </View>

        {/* User List */}
        {isLoading ? (
          <View className="flex-1 items-center justify-center py-10">
            <ActivityIndicator size="large" color={colors.purple} />
          </View>
        ) : (
          <FlatList
            data={filteredUsers}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: 10 }}
            ListEmptyComponent={() => (
              <View className="flex-1 items-center justify-center py-8">
                <Text className="text-center font-metropolis-regular text-gray-400">
                  No users found.
                </Text>
              </View>
            )}
          />
        )}
      </View>
    </>
  );
}

const tabStyles = StyleSheet.create({
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  activeTabButton: {
    borderBottomWidth: 2,
    borderBottomColor: '#ffffff',
  },
  tabButtonText: {
    fontFamily: 'Metropolis-SemiBold',
    fontSize: 16,
    color: '#9CA3AF',
  },
  activeTabButtonText: {
    color: '#ffffff',
  },
});
