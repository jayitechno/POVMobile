import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  type ListRenderItem,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Reanimated, {
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { type ChatListItem, useDeleteRoom, useListChatUsers } from '@/api/chat';
import {
  colors,
  Header,
  Image,
  Input,
  Pressable,
  Text,
  View,
} from '@/components/ui';
import { dummyImage } from '@/lib/images';

function RightAction(
  progress: SharedValue<number>,
  drag: SharedValue<number>,
  onDelete: () => void
) {
  const styleAnimation = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: drag.value + 96 }],
    };
  });

  return (
    <Reanimated.View style={styleAnimation}>
      <Pressable
        onPress={onDelete}
        className="h-full w-24 items-center justify-center bg-red-500"
      >
        <Feather name="trash-2" size={20} color="#FFFFFF" />
      </Pressable>
    </Reanimated.View>
  );
}

type ChatItemProps = {
  item: ChatListItem;
  onDelete: (roomId: number) => void;
  onPress: (item: ChatListItem) => void;
};

function ChatItem({ item, onDelete, onPress }: ChatItemProps) {
  const handleDelete = () => {
    onDelete(item.room_id);
  };

  const handlePress = () => {
    onPress(item);
  };

  return (
    <ReanimatedSwipeable
      renderRightActions={(progress, drag) =>
        RightAction(progress, drag, handleDelete)
      }
      rightThreshold={40}
      friction={2}
    >
      <Pressable
        onPress={handlePress}
        className="flex-row items-center bg-background px-6 py-4"
      >
        <View className="relative mr-4">
          <Image
            source={
              item.user.profile_image
                ? { uri: item.user.profile_image }
                : dummyImage
            }
            className="size-14 rounded-full"
            contentFit="cover"
          />
        </View>

        <View className="flex-1">
          <Text className="font-metropolis-semibold text-lg text-white">
            {item.user.name}
          </Text>
          <View className="flex-row items-center">
            {item.status === 'online' && item.unseen_count === 0 && (
              <View style={styles.onlineIndicator} />
            )}
            <Text
              className={`text-sm ${item.unseen_count > 0 ? 'text-purple' : ''}`}
              style={[
                styles.statusText,
                {
                  color:
                    item.unseen_count > 0 ? colors.purple : colors.disabled,
                },
              ]}
            >
              {item.unseen_count > 0
                ? `${item.unseen_count > 10 ? '10' : item.unseen_count}+ new message${item.unseen_count > 1 ? 's' : ''}`
                : item.status === 'online'
                  ? 'online'
                  : item.status}
            </Text>
          </View>
        </View>

        {item.unseen_count > 0 && (
          <View className="ml-2">
            <View className="size-2 rounded-full bg-purple" />
          </View>
        )}
      </Pressable>
    </ReanimatedSwipeable>
  );
}

export default function MessagesScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const { data, refetch, isLoading } = useListChatUsers();
  const deleteRoomMutation = useDeleteRoom();

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const chatData = data?.data.results || [];

  const filteredChats = chatData.filter(
    (chat) =>
      chat.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteChat = (roomId: number) => {
    Alert.alert(
      'Delete Chat',
      'Are you sure you want to delete this chat? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteRoomMutation.mutate(
              { room_id: roomId },
              {
                onSuccess: () => {
                  // Refresh the chat list after successful deletion
                  refetch();
                },
                onError: (error) => {
                  Alert.alert(
                    'Error',
                    'Failed to delete chat. Please try again.',
                    [{ text: 'OK' }]
                  );
                  console.error('Delete room error:', error);
                },
              }
            );
          },
        },
      ]
    );
  };

  const handleChatPress = (item: ChatListItem) => {
    router.push({
      pathname: '/chat-room',
      params: {
        roomId: item.room_id.toString(),
        userId: item.user.id.toString(),
      },
    });
  };

  const renderItem: ListRenderItem<ChatListItem> = ({ item }) => (
    <ChatItem
      item={item}
      onDelete={handleDeleteChat}
      onPress={handleChatPress}
    />
  );

  const ItemSeparator = () => <View className="mx-6 h-px bg-gray-800" />;

  if (isLoading) {
    return (
      <>
        <Header title="Messages" showBackButton={false} />
        <View className="flex-1 bg-background pt-4">
          <View className="px-6">
            <Input
              placeholder="Search People"
              value={searchQuery}
              onChangeText={setSearchQuery}
              rightIcon={<Feather name="search" size={20} color="#9CA3AF" />}
              className="h-16 rounded-2xl border-2 border-searchInputBorder bg-white/10 px-4 font-metropolis-regular text-white"
            />
          </View>
          <View className="flex-1 items-center justify-center">
            <Text className="text-white/70">Loading chat list...</Text>
          </View>
        </View>
      </>
    );
  }

  return (
    <>
      <Header title="Messages" showBackButton={false} />
      <View className="flex-1 bg-background pt-4">
        <View className="px-6">
          <Input
            placeholder="Search People"
            value={searchQuery}
            onChangeText={setSearchQuery}
            rightIcon={<Feather name="search" size={20} color="#9CA3AF" />}
            className="h-16 rounded-2xl border-2 border-searchInputBorder bg-white/10 px-4 font-metropolis-regular text-white"
          />
        </View>

        {filteredChats.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-white/70">
              {searchQuery ? 'No chats found' : 'No messages yet'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredChats}
            renderItem={renderItem}
            keyExtractor={(item) => item.room_id.toString()}
            ItemSeparatorComponent={ItemSeparator}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.flatListContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#FFFFFF"
                colors={['#8B5CF6']}
              />
            }
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  onlineIndicator: {
    borderRadius: 100,
    backgroundColor: colors.onlineStatus,
    width: 8,
    height: 8,
    marginRight: 4,
  },
  statusText: {
    // Base styles for status text can be added here if needed
  },
  flatListContent: {
    flexGrow: 1,
  },
});
