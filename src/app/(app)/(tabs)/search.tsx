import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  type ListRenderItem,
  TouchableOpacity,
} from 'react-native';

import { useGetProfile, useGlobalSearch } from '@/api';
import { FocusAwareStatusBar, Image, Input, Text, View } from '@/components/ui';
import { dummyImage } from '@/lib/images';

type SearchResult = {
  id: number | string;
  type: 'user' | 'hashtag';
  name: string;
  username?: string;
  avatar?: string;
  isVerified?: boolean;
  bio?: string | null;
  follower_count?: number;
  following_count?: number;
  is_follow?: boolean;
  has_active_stories?: boolean;
  // For hashtags
  hashtag?: string;
};

// Debounce hook for search
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

type SearchResultItemProps = {
  item: SearchResult;
  onPress: (item: SearchResult) => void;
};

function SearchResultItem({ item, onPress }: SearchResultItemProps) {
  return (
    <View className="flex-row items-center px-6 py-4">
      {item.type === 'user' ? (
        <TouchableOpacity
          className="flex-row items-center"
          onPress={() => onPress(item)}
        >
          <View className="relative">
            <Image
              source={item.avatar ? { uri: item.avatar } : dummyImage}
              className="size-12 rounded-full"
              contentFit="cover"
            />
            {item.has_active_stories && (
              <View className="absolute -right-1 -top-1 size-4 rounded-full border-2 border-background bg-blue-500" />
            )}
          </View>
          <View className="ml-4 flex-1">
            <View className="flex-row items-center">
              <Text className="font-metropolis-medium text-base text-white">
                {item.username}
              </Text>
              {item.isVerified && (
                <Feather
                  name="check-circle"
                  size={16}
                  color="#4CB1FF"
                  style={{ marginLeft: 4 }}
                />
              )}
            </View>
            <Text className="font-metropolis-regular text-sm text-gray_4">
              {item.name}
            </Text>
          </View>
        </TouchableOpacity>
      ) : (
        item.type === 'hashtag' && (
          <TouchableOpacity
            className="flex-row items-center"
            onPress={() => onPress(item)}
          >
            <View className="size-12 items-center justify-center rounded-full bg-gray_2">
              <Feather name="hash" size={20} color="white" />
            </View>
            <View className="ml-4 flex-1">
              <Text className="font-metropolis-medium text-base text-white">
                #{item.hashtag}
              </Text>
            </View>
          </TouchableOpacity>
        )
      )}
    </View>
  );
}

export default function Search() {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Get current user data to determine if searched user is current user
  const { data: currentUserData } = useGetProfile();
  const currentUserId = currentUserData?.data?.data?.id;

  // Use the global search API hook
  const { data: searchData, isLoading } = useGlobalSearch({
    variables: { search: debouncedSearchQuery },
    enabled: debouncedSearchQuery.length >= 2,
  });

  // Transform API data to SearchResult format
  const searchResults = useMemo(() => {
    if (debouncedSearchQuery.length < 2) {
      return [];
    }
    if (!searchData?.data) return [];

    const results: SearchResult[] = [];

    // Add users
    searchData.data.users.forEach((user: any) => {
      results.push({
        id: user.id,
        type: 'user' as const,
        name: user.name,
        username: user.username,
        avatar: user.profile_image,
        isVerified: false, // You can add verification logic later
        bio: user.bio,
        follower_count: user.follower_count,
        following_count: user.following_count,
        is_follow: user.is_follow,
        has_active_stories: user.has_active_stories,
      });
    });

    // Add hashtags
    searchData.data.hashtags.forEach((hashtag: string) => {
      results.push({
        id: `hashtag_${hashtag}`,
        type: 'hashtag' as const,
        name: hashtag,
        hashtag: hashtag,
      });
    });

    return results;
  }, [debouncedSearchQuery, searchData]);

  useFocusEffect(
    useCallback(() => {
      return () => {
        setSearchQuery('');
      };
    }, [])
  );

  const handleResultPress = (item: SearchResult) => {
    if (item.type === 'hashtag') {
      router.push({
        pathname: '/(app)/hashtag-posts',
        params: { hashtag: item.hashtag },
      });
    } else if (item.type === 'user') {
      const isCurrentUser = currentUserId === item.id;
      if (isCurrentUser) {
        router.push('/(app)/(tabs)/profile');
      } else {
        router.push({
          pathname: '/(app)/user-profile',
          params: { userId: item.id },
        });
      }
    }
  };

  const renderItem: ListRenderItem<SearchResult> = ({ item }) => (
    <SearchResultItem item={item} onPress={handleResultPress} />
  );

  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View className="flex-1 items-center justify-center py-20">
          <ActivityIndicator size="large" color="#4CB1FF" />
          <Text className="mt-4 font-metropolis-regular text-gray_4">
            Searching...
          </Text>
        </View>
      );
    }

    if (debouncedSearchQuery.length > 0 && searchResults.length === 0) {
      return (
        <View className="flex-1 items-center justify-center py-20">
          <Feather name="search" size={48} color="#9CA3AF" />
          <Text className="mt-4 font-metropolis-medium text-white">
            No results found
          </Text>
          <Text className="mt-2 px-6 text-center font-metropolis-regular text-gray_4">
            Try searching for something else
          </Text>
        </View>
      );
    }

    return null;
  };

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-background">
        <View className="px-6 pt-16">
          <Text className="text-left font-metropolis-bold text-3xl text-white">
            Search
          </Text>
          <Text></Text>
        </View>
        <View className="px-6">
          <Input
            placeholder="Search"
            value={searchQuery}
            onChangeText={setSearchQuery}
            rightIcon={<Feather name="search" size={20} color="#9CA3AF" />}
            className="h-16 rounded-2xl border-2 border-searchInputBorder bg-white/10 px-4 font-metropolis-regular text-white"
          />
        </View>

        <FlatList
          data={searchResults}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          ListEmptyComponent={renderEmptyState}
        />
      </View>
    </>
  );
}
