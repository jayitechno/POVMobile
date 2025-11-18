import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as React from 'react';
import { Platform, Pressable, SafeAreaView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import colors from './colors';

type HeaderProps = {
  title?: string;
  leftContent?: React.ReactNode;
  rightContent?: React.ReactNode;
  className?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
};

export const Header = ({
  title,
  leftContent,
  rightContent,
  className = '',
  showBackButton = true,
  onBackPress,
}: HeaderProps) => {
  const insets = useSafeAreaInsets();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <SafeAreaView
      style={{
        paddingTop: Platform.OS === 'android' ? insets.top + 10 : 0,
        backgroundColor: colors.background,
      }}
    >
      <View
        className={`flex-row items-center justify-between ${className || 'px-6 pb-4'}`}
      >
        {/* Left Content */}
        <View className="w-20">
          {showBackButton ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="back-button"
              onPress={handleBackPress}
              hitSlop={16}
            >
              <View className="size-12 items-center justify-center rounded-2xl border border-headerBackBorder">
                <Ionicons name="chevron-back" size={24} color={colors.gray_6} />
              </View>
            </Pressable>
          ) : (
            leftContent
          )}
        </View>

        {/* Center Title */}
        <View className="flex-1 items-center">
          <Text className="font-metropolis-semibold text-2xl text-gray_6">
            {title}
          </Text>
        </View>

        {/* Right Content */}
        <View className="w-20 items-end">{rightContent}</View>
      </View>
    </SafeAreaView>
  );
};
