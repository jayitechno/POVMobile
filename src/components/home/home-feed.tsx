import { ImageBackground } from 'expo-image';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  type LayoutChangeEvent,
  type ListRenderItem,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { HomeFeedPost } from '@/api/posts/types';
import { useHomeFeed } from '@/api/posts/use-home-feed';
import { colors, Text, View } from '@/components/ui';
import { homeScreenBackground } from '@/lib/images';

import { EmojiFilterRow } from './emoji-filter-row';
import { FeedItem } from './feed-item';
import { StoryView } from './story-view';

const { height: screenHeight } = Dimensions.get('window');

function StorySection({ insets }: { insets: any }) {
  // Use percentage-based height for story section
  const storySectionHeight = screenHeight * 0.16;

  return (
    <View>
      <StoryView
        style={{
          minHeight: storySectionHeight,
          paddingTop: insets.top + 10,
          paddingBottom: 5,
        }}
      />
    </View>
  );
}

export function HomeFeed() {
  const insets = useSafeAreaInsets();
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [flatListHeight, setFlatListHeight] = useState<number | null>(null);
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<'suggest' | 'following'>(
    'suggest'
  );
  const baseTabBarHeight = Platform.OS === 'android' ? 58 : 65;
  const TAB_BAR_HEIGHT = baseTabBarHeight + insets.bottom;

  // Scroll detection for emoji row visibility
  const lastScrollY = useRef(0);
  const emojiRowVisible = useSharedValue(1);
  // Track if we've already triggered preload for current page
  const preloadTriggeredForPage = useRef<number | null>(null);

  // Fetch feed data using the hook with emoji filter and tab
  const {
    data,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useHomeFeed({
    variables: {
      emoji: selectedEmoji || undefined,
      tab: selectedTab === 'suggest' ? 'suggest' : undefined,
    },
  });

  // Flatten all pages into a single array
  const feedData = useMemo(() => {
    return data?.pages?.flatMap((page) => page.data.results) || [];
  }, [data?.pages]);

  function handleEmojiSelect(emoji: string | null) {
    setSelectedEmoji(emoji);
    setActiveVideoIndex(0);
    preloadTriggeredForPage.current = null; // Reset preload tracking
  }

  function handleTabSelect(tab: 'suggest' | 'following') {
    setSelectedTab(tab);
    setActiveVideoIndex(0);
    preloadTriggeredForPage.current = null; // Reset preload tracking
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const currentScrollY = event.nativeEvent.contentOffset.y;
    const scrollDiff = currentScrollY - lastScrollY.current;

    // Show/hide emoji row based on scroll direction
    if (scrollDiff > 10 && emojiRowVisible.value === 1) {
      // Scrolling down - hide
      emojiRowVisible.value = withTiming(0, { duration: 200 });
    } else if (scrollDiff < -10 && emojiRowVisible.value === 0) {
      // Scrolling up - show
      emojiRowVisible.value = withTiming(1, { duration: 200 });
    }

    lastScrollY.current = currentScrollY;
  }

  const emojiRowAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: emojiRowVisible.value,
      transform: [
        {
          translateY: withTiming(emojiRowVisible.value === 1 ? 0 : -60, {
            duration: 200,
          }),
        },
      ],
    };
  });

  // Calculate story section height using percentage
  const storySectionHeight = screenHeight * 0.15; // 15% of screen height

  const videoItemHeight = React.useMemo(() => {
    const insetTop = Platform.OS === 'android' ? insets.top : 0;
    const rawHeight =
      screenHeight - storySectionHeight - TAB_BAR_HEIGHT + insetTop;

    return Math.round(rawHeight);
  }, [storySectionHeight, TAB_BAR_HEIGHT, insets.top]);

  const renderFeedItem: ListRenderItem<HomeFeedPost> = ({ item, index }) => {
    return (
      <FeedItem
        post={item}
        isActive={index === activeVideoIndex}
        storyViewHeight={storySectionHeight}
        itemHeight={flatListHeight || videoItemHeight}
      />
    );
  };

  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: any) => {
      if (viewableItems.length > 0) {
        const visibleIndex = viewableItems[0].index;
        if (visibleIndex !== null && visibleIndex !== activeVideoIndex) {
          setActiveVideoIndex(visibleIndex);

          // Preload next page when viewing 10th item within current batch (out of 15)
          // This ensures data is loaded before reaching the last post of current page
          const positionInBatch = visibleIndex % 15;
          if (positionInBatch === 10 && hasNextPage && !isFetchingNextPage) {
            // Calculate which page we're on (assuming 15 items per page)
            const currentPage = Math.floor(visibleIndex / 15);
            // Only trigger once per page
            if (preloadTriggeredForPage.current !== currentPage) {
              preloadTriggeredForPage.current = currentPage;
              fetchNextPage();
            }
          }
        }
      }
    },
    [activeVideoIndex, hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 80,
    waitForInteraction: false,
  };

  const getItemLayout = (_data: any, index: number) => {
    const height = flatListHeight || videoItemHeight;
    return {
      length: height,
      offset: height * index,
      index,
    };
  };

  const handleFlatListLayout = useCallback((e: LayoutChangeEvent) => {
    const { height } = e.nativeEvent.layout;
    setFlatListHeight(height);
  }, []);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View
          className="items-center justify-center py-5"
          style={{
            height: flatListHeight || videoItemHeight,
          }}
        >
          <ActivityIndicator size="small" color={colors.white} />
          <Text className="mt-2 font-metropolis-medium text-white">
            Loading more posts...
          </Text>
        </View>
      );
    }
    return null;
  }, [isFetchingNextPage, flatListHeight, videoItemHeight]);

  const EmptyComponent = () => {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{
          height: flatListHeight || videoItemHeight,
          backgroundColor: colors.background,
        }}
      >
        <Text className="font-metropolis-medium text-lg text-white">
          No posts available...
        </Text>
      </View>
    );
  };

  return (
    <ImageBackground
      source={homeScreenBackground}
      style={{ flex: 1 }}
      contentFit="cover"
    >
      <StorySection insets={insets} />
      <View className="flex-1 overflow-hidden rounded-t-3xl">
        {isLoading && (
          <View className="flex-1 items-center justify-center">
            <Text className="font-metropolis-medium text-lg text-white">
              Loading...
            </Text>
            <ActivityIndicator size="small" color={colors.white} />
          </View>
        )}

        {!isLoading && !isError && videoItemHeight > 0 && (
          <FlatList
            pagingEnabled
            data={feedData}
            renderItem={renderFeedItem}
            keyExtractor={(item) => item.id.toString()}
            getItemLayout={getItemLayout}
            onViewableItemsChanged={handleViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            showsVerticalScrollIndicator={false}
            decelerationRate="normal"
            overScrollMode="never"
            bounces={false}
            ListEmptyComponent={EmptyComponent}
            ListFooterComponent={renderFooter}
            onLayout={handleFlatListLayout}
            disableIntervalMomentum={true}
            scrollEventThrottle={16}
            onScroll={handleScroll}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.3}
          />
        )}

        {/* Emoji Filter Row - Overlay */}
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 10,
            },
            emojiRowAnimatedStyle,
          ]}
        >
          <EmojiFilterRow
            selectedEmoji={selectedEmoji}
            onEmojiSelect={handleEmojiSelect}
            selectedTab={selectedTab}
            onTabSelect={handleTabSelect}
          />
        </Animated.View>
      </View>
    </ImageBackground>
  );
}
