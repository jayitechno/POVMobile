import { AntDesign } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ImageBackground, Pressable, StyleSheet } from 'react-native';
import { FlatList, type ListRenderItem } from 'react-native';

import { useGetProfile } from '@/api/profile';
import { useStoryFeed } from '@/api/story';
import { colors, Image, Text, View } from '@/components/ui';
import { appNameLogo, dummyImage, storyOverlay } from '@/lib/images';
import type { StoryThumbnail } from '@/types/story';

type Props = {
  style?: any;
};

function AddStoryItem({
  currentUserProfile,
  hasStories,
}: {
  currentUserProfile?: { id: string; avatar: string | null; name: string };
  hasStories?: boolean;
}) {
  const handleAddStory = () => {
    router.push('/story-camera');
  };

  const handleViewOwnStories = () => {
    if (currentUserProfile?.id) {
      router.push({
        pathname: '/(app)/story/[user-id]',
        params: { 'user-id': currentUserProfile.id },
      });
    }
  };

  return (
    <Pressable className="w-[100px] items-center">
      {hasStories ? (
        // User has stories - show gradient border like other users
        <View className="relative" style={styles.storyItem}>
          <ImageBackground
            source={storyOverlay}
            className="size-full"
            style={styles.storyItem}
          >
            <Pressable
              onPress={handleViewOwnStories}
              className="absolute inset-0 items-center justify-center"
            >
              <View className="size-[62px] overflow-hidden rounded-full">
                <Image
                  source={
                    currentUserProfile?.avatar
                      ? { uri: currentUserProfile.avatar }
                      : dummyImage
                  }
                  className="size-full"
                  contentFit="cover"
                />
              </View>
            </Pressable>
          </ImageBackground>
          {/* Add story plus button */}
          <Pressable
            onPress={handleAddStory}
            className="absolute bottom-1 right-1 size-6 items-center justify-center rounded-full border-2 border-white bg-blue-500"
          >
            <AntDesign name="plus" size={14} color="white" />
          </Pressable>
        </View>
      ) : (
        // MODIFIED: User has no stories - show only avatar with a plus button
        <View className="items-center justify-center" style={styles.storyItem}>
          <View className="relative size-[62px]">
            <View className="size-full overflow-hidden rounded-full">
              <Image
                source={
                  currentUserProfile?.avatar
                    ? { uri: currentUserProfile.avatar }
                    : dummyImage
                }
                className="size-full"
                contentFit="cover"
              />
            </View>
            {/* Add story plus button */}
            <Pressable
              onPress={handleAddStory}
              className="absolute bottom-0 right-0 size-6 items-center justify-center rounded-full border-2 border-white bg-blue-500"
            >
              <AntDesign name="plus" size={14} color="white" />
            </Pressable>
          </View>
        </View>
      )}
      <Text
        className="mt-2 w-[100px] text-center font-metropolis-medium text-sm text-white"
        numberOfLines={1}
      >
        Your Story
      </Text>
    </Pressable>
  );
}

function StoryItem({ item }: { item: StoryThumbnail }) {
  const handlePress = () => {
    router.push({
      pathname: '/(app)/story/[user-id]',
      params: { 'user-id': item.id },
    });
  };
  return (
    <Pressable onPress={handlePress} className="w-[100px] items-center">
      {!item.isViewed ? (
        <View className="relative" style={styles.storyItem}>
          <ImageBackground
            source={storyOverlay}
            className="size-full"
            style={styles.storyItem}
          >
            <View className="absolute inset-0 items-center justify-center">
              <View className="size-[62px] overflow-hidden rounded-full">
                <Image
                  source={{ uri: item.avatar }}
                  className="size-full"
                  contentFit="cover"
                />
              </View>
            </View>
          </ImageBackground>
        </View>
      ) : (
        <View className="items-center justify-center" style={styles.storyItem}>
          <View className="relative size-[70px]">
            <View
              className="absolute inset-0 size-full rounded-full border-2"
              style={{ borderColor: colors.storyBorder }}
            />
            <View className="m-1 size-[62px] overflow-hidden rounded-full">
              <Image
                source={{ uri: item.avatar }}
                className="size-full"
                contentFit="cover"
              />
            </View>
          </View>
        </View>
      )}
      <Text
        className="mt-2 w-[85px] text-center font-metropolis-medium text-sm text-white"
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {item.name}
      </Text>
    </Pressable>
  );
}

function LogoItem() {
  return (
    <View className="items-center justify-center" style={styles.logoItem}>
      <Image source={appNameLogo} className="size-20" contentFit="contain" />
    </View>
  );
}

export function StoryView({ style }: Props) {
  const { data: storyFeed, isLoading, isError } = useStoryFeed();
  const { data: profileData } = useGetProfile();

  // Get current user profile from profile API
  const currentUserProfile = React.useMemo(() => {
    if (!profileData?.data?.data) return undefined;

    const profile = profileData.data.data;
    return {
      id: profile.id.toString(),
      avatar: profile.profile_image,
      name: profile.name,
      hasStories: profile.has_active_stories,
    };
  }, [profileData]);

  // Map StoryFeedUser to StoryThumbnail (exclude current user from the story list)
  const storyUsers: StoryThumbnail[] = React.useMemo(() => {
    if (!storyFeed?.results?.data) return [];

    return storyFeed.results.data
      .filter((user: any) => !user.is_current_user_story) // Exclude current user
      .filter((user: any) => user.stories.length > 0) // Only show users with stories
      .map((user: any) => ({
        id: user.user_id.toString(),
        username: user.username,
        avatar: user.profile_image,
        hasStory: user.stories.length > 0,
        isViewed: user.stories.every((story: any) => story.is_seen),
        name: user.name,
      }));
  }, [storyFeed]);

  const renderItem: ListRenderItem<StoryThumbnail | 'add-story' | 'logo'> = ({
    item,
  }) => {
    if (item === 'logo') {
      return <LogoItem />;
    }
    if (item === 'add-story') {
      return (
        <AddStoryItem
          currentUserProfile={currentUserProfile}
          hasStories={currentUserProfile?.hasStories}
        />
      );
    }
    return <StoryItem item={item} />;
  };

  const data: (StoryThumbnail | 'add-story' | 'logo')[] = [
    'logo',
    'add-story',
    ...storyUsers,
  ];

  // Show loading state if needed
  if (isLoading) {
    return (
      <View style={style}>
        <FlatList
          data={['logo', 'add-story']}
          renderItem={renderItem}
          keyExtractor={(item) => item as string}
          horizontal
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.flatListContent}
        />
      </View>
    );
  }

  // Show error state or fallback to just logo and add story
  if (isError) {
    return (
      <View style={style}>
        <FlatList
          data={['logo', 'add-story']}
          renderItem={renderItem}
          keyExtractor={(item) => item as string}
          horizontal
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.flatListContent}
        />
      </View>
    );
  }

  return (
    <View style={style}>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => {
          if (item === 'logo') return 'logo';
          if (item === 'add-story') return 'add-story';
          return item.id;
        }}
        horizontal
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.flatListContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  storyItem: {
    width: 70,
    height: 70,
  },
  logoItem: {
    width: 80,
    height: 80,
    marginLeft: 20,
    marginRight: 4,
  },
  flatListContent: {
    paddingRight: 16,
  },
});
