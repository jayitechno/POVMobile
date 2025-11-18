import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Alert, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';

import { useAllUsers } from '@/api/story';
import type { TaggableUser } from '@/api/story/types';
import {
  Button,
  Checkbox,
  colors,
  ControlledInput,
  FocusAwareStatusBar,
  Image,
  Text,
  View,
} from '@/components/ui';
import { useDebounce } from '@/lib/hooks';
import { useTaggedPeople } from '@/lib/tagged-people';

const schema = z.object({
  search: z.string().optional(),
});

type FormType = z.infer<typeof schema>;

type PersonItemProps = {
  item: TaggableUser;
  onSelectionChange: (
    userId: number,
    isSelected: boolean,
    userInfo: TaggableUser
  ) => void;
};

// Memoize PersonItem to prevent unnecessary re-renders
const PersonItem = React.memo(
  ({ item, onSelectionChange }: PersonItemProps) => {
    const [isSelected, setIsSelected] = useState(false);

    const handleToggle = useCallback(() => {
      const newSelection = !isSelected;
      setIsSelected(newSelection);
      onSelectionChange(item.user_id, newSelection, item);
    }, [isSelected, item, onSelectionChange]);

    return (
      <View className="mb-4 flex-row items-center rounded-2xl bg-[#1F1F1F] p-4">
        {item.profile_image ? (
          <Image
            source={{
              uri: item.profile_image,
            }}
            className="mr-3 size-16 rounded-full"
          />
        ) : (
          <View className="mr-3 size-16 items-center justify-center rounded-full bg-white/10">
            <Ionicons name="person" size={24} color={colors.gray_4} />
          </View>
        )}
        <View className="flex-1">
          <Text className="font-metropolis-semibold text-base text-white">
            {item.name}
          </Text>
          <Text className="font-metropolis-regular text-sm text-gray-400">
            @{item.username}
          </Text>
        </View>
        <View className="ml-3">
          <Checkbox
            checked={isSelected}
            onChange={handleToggle}
            accessibilityLabel={`Toggle ${item.name}`}
          />
        </View>
      </View>
    );
  }
);

function useTagPeopleLogic(imageIndex: number) {
  const [selectedUsers, setSelectedUsers] = useState<Map<number, TaggableUser>>(
    new Map()
  );
  const { addTaggedPersonToImage } = useTaggedPeople();

  const handleSelectionChange = useCallback(
    (userId: number, isSelected: boolean, userInfo: TaggableUser) => {
      setSelectedUsers((prev) => {
        const newMap = new Map(prev);
        if (isSelected) {
          newMap.set(userId, userInfo);
        } else {
          newMap.delete(userId);
        }
        return newMap;
      });
    },
    []
  );

  const handleConfirm = useCallback(() => {
    if (selectedUsers.size === 0) {
      Alert.alert('No Selection', 'Please select at least one person to tag.');
      return;
    }

    // Add each selected user to the specific image index
    Array.from(selectedUsers.values()).forEach((user) => {
      addTaggedPersonToImage(imageIndex, {
        user_id: user.user_id,
        username: user.username,
      });
    });

    router.back();
  }, [selectedUsers, imageIndex, addTaggedPersonToImage]);

  return {
    selectedUsers,
    handleSelectionChange,
    handleConfirm,
  };
}

export default function TagPeopleScreen() {
  const inset = useSafeAreaInsets();
  const { imageIndex: imageIndexParam } = useLocalSearchParams<{
    imageIndex?: string;
  }>();

  // Parse imageIndex, default to 0 if not provided
  const imageIndex = imageIndexParam ? parseInt(imageIndexParam, 10) : 0;

  const { control, watch } = useForm<FormType>({
    resolver: zodResolver(schema),
  });

  const searchQuery = watch('search');
  const debouncedSearch = useDebounce(searchQuery, 500);
  const { selectedUsers, handleSelectionChange, handleConfirm } =
    useTagPeopleLogic(imageIndex);

  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    isError,
  } = useAllUsers({
    search: debouncedSearch?.trim() || undefined,
  });

  // Flatten all pages into a single array
  const allUsers = useMemo(() => {
    return data?.pages?.flatMap((page) => page.results) || [];
  }, [data?.pages]);

  const selectedCount = selectedUsers.size;

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderItem = useCallback(
    ({ item }: { item: TaggableUser }) => (
      <PersonItem item={item} onSelectionChange={handleSelectionChange} />
    ),
    [handleSelectionChange]
  );

  const getItemLayout = useCallback(
    (data: ArrayLike<TaggableUser> | null | undefined, index: number) => ({
      length: 88, // Approximate height of PersonItem (64px image + 16px margin + 8px padding)
      offset: 88 * index,
      index,
    }),
    []
  );

  const keyExtractor = useCallback(
    (item: TaggableUser) => item.user_id.toString(),
    []
  );

  const renderFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View className="items-center py-5">
          <ActivityIndicator size="small" color={colors.purple} />
          <Text className="mt-2 font-metropolis-regular text-gray-400">
            Loading more users...
          </Text>
        </View>
      );
    }
    return null;
  }, [isFetchingNextPage]);

  const renderEmptyComponent = useCallback(
    () => (
      <View className="flex-1 items-center justify-center py-8">
        <Text className="text-center font-metropolis-regular text-gray-400">
          {debouncedSearch?.trim()
            ? 'No users found matching your search.'
            : 'No users available.'}
        </Text>
      </View>
    ),
    [debouncedSearch]
  );

  return (
    <>
      <FocusAwareStatusBar />
      <View
        className="flex-1 bg-background px-6 pt-4"
        style={{
          paddingBottom: inset.bottom,
        }}
      >
        <ControlledInput
          testID="people-search-input"
          control={control}
          name="search"
          placeholder="Search for Followers..."
          autoCapitalize="none"
          rightIcon={<Ionicons name="search" size={20} color={colors.gray_4} />}
          className="h-16 rounded-2xl border-2 border-searchInputBorder bg-white/10 px-4 font-metropolis-regular text-white"
        />

        <View className="flex-1">
          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color={colors.purple} />
              <Text className="mt-2 font-metropolis-regular text-white">
                Loading users...
              </Text>
            </View>
          ) : isError ? (
            <View className="flex-1 items-center justify-center">
              <Text className="text-center font-metropolis-regular text-red-400">
                Failed to load users. Please try again.
              </Text>
            </View>
          ) : (
            <FlatList
              data={allUsers}
              renderItem={renderItem}
              keyExtractor={keyExtractor}
              getItemLayout={getItemLayout}
              showsVerticalScrollIndicator={false}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.3}
              maxToRenderPerBatch={10}
              updateCellsBatchingPeriod={50}
              initialNumToRender={15}
              windowSize={10}
              removeClippedSubviews={true}
              ListFooterComponent={renderFooter}
              ListEmptyComponent={renderEmptyComponent}
            />
          )}
        </View>

        <Button
          label={'Confirm'}
          onPress={handleConfirm}
          disabled={selectedCount === 0}
        />
      </View>
    </>
  );
}
