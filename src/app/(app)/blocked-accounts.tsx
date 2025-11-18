import React from 'react';
import { FlatList, type ListRenderItem } from 'react-native';

import {
  AnimatedView,
  Button,
  FocusAwareStatusBar,
  Image,
  Text,
  View,
} from '@/components/ui';

type BlockedUser = {
  id: string;
  name: string;
  username: string;
  avatar: string;
};

// Mock data - in a real app, this would come from an API
const blockedUsersData: BlockedUser[] = [
  {
    id: '1',
    name: 'Jessica Jones',
    username: '@jessicajones',
    avatar: 'https://i.pravatar.cc/150?img=1',
  },
  {
    id: '2',
    name: 'David Lee',
    username: '@davidlee',
    avatar: 'https://i.pravatar.cc/150?img=2',
  },
  {
    id: '3',
    name: 'Emily Brown',
    username: '@emilybrown',
    avatar: 'https://i.pravatar.cc/150?img=3',
  },
  {
    id: '4',
    name: 'Robert Wilson',
    username: '@robertwilson',
    avatar: 'https://i.pravatar.cc/150?img=4',
  },
];

type Props = {
  user: BlockedUser;
  onUnblock: (userId: string) => void;
  index: number;
};

function BlockedUserItem({ user, index }: Props) {
  return (
    <AnimatedView index={index}>
      <View className="flex-row items-center justify-between px-6 py-4">
        <View className="flex-1 flex-row items-center">
          <Image
            source={{ uri: user.avatar }}
            className="mr-3 size-16 rounded-full"
            contentFit="cover"
          />
          <View className="flex-1">
            <Text className="font-metropolis-medium text-base text-white">
              {user.name}
            </Text>
            <Text className="mt-1 text-sm text-gray-400">{user.username}</Text>
          </View>
        </View>

        <Button
          testID="login-button"
          label={'Unblock'}
          className="h-10"
          textClassName="text-base font-metropolis-medium"
        />
      </View>
    </AnimatedView>
  );
}

const EmptyComponent = () => (
  <AnimatedView index={0}>
    <View className="flex-1 items-center justify-center px-6 py-16">
      <Text className="mb-2 text-center font-metropolis-medium text-lg text-white">
        No blocked accounts
      </Text>
      <Text className="text-center text-gray-400">
        You haven't blocked any accounts yet.
      </Text>
    </View>
  </AnimatedView>
);

export default function BlockedAccountsScreen() {
  const [blockedUsers, setBlockedUsers] =
    React.useState<BlockedUser[]>(blockedUsersData);

  const handleUnblock = (userId: string) => {
    setBlockedUsers((prev) => prev.filter((user) => user.id !== userId));
    // In a real app, you would also make an API call here
  };

  const renderItem: ListRenderItem<BlockedUser> = ({ item, index }) => (
    <BlockedUserItem user={item} onUnblock={handleUnblock} index={index} />
  );

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-background">
        <FlatList
          data={blockedUsers}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={EmptyComponent}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 20, backgroundColor: '#121212' }}
        />
      </View>
    </>
  );
}
