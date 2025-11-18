import { type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { logo } from '@/lib/images';

import colors from './colors';
import { Image } from './image';

type CurvedTabBarProps = BottomTabBarProps;

type TabButtonProps = {
  index: number;
  isFocused: boolean;
  onPress: () => void;
  tabBarIcon?: any;
};

function MiddleTabButton({
  onPress,
}: Omit<TabButtonProps, 'index' | 'tabBarIcon' | 'isFocused'>) {
  return (
    <Pressable onPress={onPress}>
      <Image source={logo} contentFit="contain" style={styles.middleTabLogo} />
      <View className="mt-4" />
    </Pressable>
  );
}

function RegularTabButton({
  isFocused,
  tabBarIcon,
  onPress,
}: Omit<TabButtonProps, 'index'>) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 items-center justify-center"
      style={styles.regularTabButton}
    >
      {tabBarIcon &&
        tabBarIcon({
          focused: isFocused,
          color: isFocused ? colors.purple : colors.white,
          size: 24,
        })}
    </Pressable>
  );
}

export function CurvedTabBar({
  state,
  descriptors,
  navigation,
}: CurvedTabBarProps) {
  // Hide tab bar when camera is active
  const currentRoute = state.routes[state.index];
  if (currentRoute.name === 'camera') {
    return null;
  }

  // Define the visual order (different from tab order)
  // Tab order: index(0), camera(1), messages(2), profile(3), search(4)
  // Visual order: camera, search, index(center), messages, profile
  const getVisualIndex = (tabIndex: number, routeName: string) => {
    switch (routeName) {
      case 'camera':
        return 0;
      case 'search':
        return 1;
      case 'index':
        return 2; // Center position
      case 'messages':
        return 3;
      case 'profile':
        return 4;
      default:
        return tabIndex;
    }
  };

  // Sort routes by visual position
  const visualRoutes = state.routes
    .map((route, index) => ({
      ...route,
      originalIndex: index,
      visualIndex: getVisualIndex(index, route.name),
    }))
    .sort((a, b) => a.visualIndex - b.visualIndex);

  const tabBarHeight = Platform.OS === 'android' ? 64 : 65;

  return (
    <View className="w-full bg-tabBarColor" style={styles.tabBarContainer}>
      <View
        className="w-full flex-row items-center justify-center"
        style={[
          styles.tabBarContent,
          {
            height: tabBarHeight,
          },
        ]}
      >
        {visualRoutes.map((route, _visualIndex) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === route.originalIndex;
          const isMiddleTab = route.name === 'index'; // Home tab is always center

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const tabProps = {
            index: route.originalIndex,
            isFocused,
            onPress,
            tabBarIcon: options.tabBarIcon,
          };

          return (
            <View
              key={route.key}
              className="flex-1 items-center justify-center"
            >
              {isMiddleTab ? (
                <MiddleTabButton {...tabProps} />
              ) : (
                <RegularTabButton {...tabProps} />
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  middleTabLogo: {
    height: 64,
    width: 64,
  },
  regularTabButton: {
    width: '100%',
  },
  tabBarContainer: {
    boxShadow: '0 -10px 24px 0 rgba(255,255,255,0.15)',
  },
  tabBarContent: {
    paddingHorizontal: 4,
  },
});
