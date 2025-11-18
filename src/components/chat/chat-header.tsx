import { Entypo, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { colors, Image } from '@/components/ui';
import { dummyImage } from '@/lib/images';

type ChatHeaderProps = {
  userName: string;
  userAvatar: string;
  lastSeen?: string;
  onBackPress?: () => void;
  onMorePress?: () => void;
};

export function ChatHeader({
  userName,
  userAvatar,
  lastSeen,
  onBackPress,
  onMorePress,
}: ChatHeaderProps) {
  const router = useRouter();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  const handleMorePress = () => {
    if (onMorePress) {
      onMorePress();
    }
  };

  return (
    <View className="bg-background">
      <View className="flex-row items-center justify-between px-4 py-3">
        {/* Back Button */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="back-button"
          onPress={handleBackPress}
          hitSlop={10}
        >
          <View className="size-12 items-center justify-center rounded-2xl border border-headerBackBorder">
            <Ionicons name="chevron-back" size={24} color={colors.gray_6} />
          </View>
        </Pressable>

        {/* User Profile Section */}
        <View className="mx-4 flex-1 flex-row items-center">
          <Image
            source={userAvatar ? { uri: userAvatar } : dummyImage}
            className="size-12 rounded-full"
            contentFit="cover"
          />

          <View className="ml-3 flex-1">
            <Text className="font-metropolis-semibold text-lg text-white">
              {userName}
            </Text>
            {lastSeen && (
              <Text className="font-metropolis-regular text-sm text-gray-400">
                {lastSeen}
              </Text>
            )}
          </View>
        </View>

        {/* More Options Button */}
        <Pressable
          onPress={handleMorePress}
          className="size-10 items-center justify-center rounded-full border border-white/20"
          accessibilityRole="button"
          accessibilityLabel="More options"
        >
          <Entypo name="dots-three-horizontal" size={20} color={colors.white} />
        </Pressable>
      </View>
    </View>
  );
}
