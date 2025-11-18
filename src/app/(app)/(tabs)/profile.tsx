import { Ionicons, Octicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Linking,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGetProfile } from '@/api/profile';
import {
  HighlightsSection,
  PostsTab,
  StarredTab,
  VideosTab,
} from '@/components/profile';
import { colors, CustomTabView, Image, Text } from '@/components/ui';
import {
  images as imagesIcon,
  profileScreenBackground,
  settingHeader,
  share,
  starred,
  verified,
  videos,
} from '@/lib/images';

const ProfileTabView = () => {
  const { data: profileData } = useGetProfile();
  const userId = profileData?.data?.data?.id;

  const handlePostPress = (post: any, _index: number) => {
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

  if (!userId) {
    return (
      <View className="min-h-[300px] items-center justify-center">
        <ActivityIndicator size="large" color={colors.purple} />
      </View>
    );
  }

  const tabs = [
    {
      name: 'Posts',
      icon: imagesIcon,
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
      name: 'Starred',
      icon: starred,
      component: () => (
        <StarredTab onStarredPostPress={handleStarredPostPress} />
      ),
    },
  ];

  return <CustomTabView tabs={tabs} />;
};

type ProfileHeaderProps = {
  topInset: number;
};

function ProfileHeader({ topInset: _topInset }: ProfileHeaderProps) {
  return (
    <View className="flex-row items-center justify-between px-6">
      <TouchableOpacity onPress={() => router.push('/(app)/settings')}>
        <View className="size-12 items-center justify-center rounded-2xl border border-headerBackBorder">
          <Ionicons name="settings-outline" size={24} color={colors.gray_6} />
        </View>
      </TouchableOpacity>
      <View className="flex-row items-center justify-between gap-2">
        <TouchableOpacity
          className="size-12 items-center justify-center rounded-2xl border border-headerBackBorder bg-background"
          onPress={() => router.push('/(app)/tagged-posts')}
        >
          <Image source={settingHeader} className="size-8" />
        </TouchableOpacity>
        <TouchableOpacity className="size-12 items-center justify-center rounded-2xl border border-headerBackBorder bg-background">
          <Image source={share} className="size-6 " />
        </TouchableOpacity>
      </View>
    </View>
  );
}

type ProfileInfoProps = {
  profile: any;
};

function ProfileInfo({ profile }: ProfileInfoProps) {
  return (
    <View className="mb-6 px-6">
      <View className="mb-2 items-center">
        <Image
          source={{
            uri: profile?.profile_image || 'https://i.pravatar.cc/150?img=25',
          }}
          className="size-24 rounded-full"
        />
      </View>

      <View className="items-center">
        <View className="flex-row items-center gap-2">
          <Text className="font-metropolis-bold text-xl text-white">
            {profile?.name || 'User'}
          </Text>
          <Image source={verified} className="size-6" />
        </View>
      </View>

      <View className="mb-4 items-center">
        <Text className="font-metropolis-medium text-base text-white">
          @{profile?.username || 'username'}
        </Text>
      </View>

      {profile?.bio && (
        <View className="mb-4 items-center">
          <Text className="text-center text-base leading-6 text-white/70">
            {profile.bio}
          </Text>
        </View>
      )}

      {profile?.website_link && (
        <View className="mb-4 items-center">
          <TouchableOpacity
            onPress={() => {
              Linking.openURL(profile.website_link);
            }}
          >
            <Text className="font-metropolis-medium text-base text-linkColor underline">
              {profile.website_link}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View className="mb-6 flex-row items-center justify-center gap-8">
        <TouchableOpacity
          className="items-center"
          onPress={() =>
            router.push({
              pathname: '/(app)/user-details',
              params: { userId: profile?.id },
            })
          }
        >
          <Text className="font-metropolis-semibold text-xl text-white">
            {profile?.following_count || 0}
          </Text>
          <Text className="text-sm text-white/70">Following</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center"
          onPress={() =>
            router.push({
              pathname: '/(app)/user-details',
              params: { userId: profile?.id },
            })
          }
        >
          <Text className="font-metropolis-semibold text-xl text-white">
            {profile?.follower_count || 0}
          </Text>
          <Text className="text-sm text-white/70">Followers</Text>
        </TouchableOpacity>
      </View>

      <View className="items-center">
        <TouchableOpacity
          className="min-w-[100px] rounded-xl border-2 border-white bg-transparent px-6 py-2"
          onPress={() => router.push('/(app)/edit-profile')}
        >
          <View className="flex-row items-center justify-center gap-2">
            <Octicons name="pencil" size={18} color={colors.white} />
            <Text className="font-metropolis-medium text-base text-white">
              Edit Profile
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function Profile() {
  const { top } = useSafeAreaInsets();
  const { data, isLoading } = useGetProfile();

  const profile = data?.data?.data;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color={colors.purple} />
      </View>
    );
  }

  return (
    <>
      <ImageBackground
        source={profileScreenBackground}
        className="flex-1"
        style={{ paddingTop: Platform.OS === 'android' ? top + 10 : top }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <ProfileHeader topInset={top} />
          <ProfileInfo profile={profile} />
          <HighlightsSection highlights={profile?.highlights || []} />
          <ProfileTabView />
        </ScrollView>
      </ImageBackground>
    </>
  );
}
