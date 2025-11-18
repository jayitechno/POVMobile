import React from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Text, View } from '@/components/ui';

type TabType = 'suggest' | 'following';

type Props = {
  selectedEmoji: string | null;
  onEmojiSelect: (emoji: string | null) => void;
  selectedTab: TabType;
  onTabSelect: (tab: TabType) => void;
};

const EMOJIS = ['😂', '❤️', '🤔', '😭', '🙌', '🔥', '💯', '✨', '👍', '🎉'];

export function EmojiFilterRow({
  selectedEmoji,
  onEmojiSelect,
  selectedTab,
  onTabSelect,
}: Props) {
  function handleEmojiPress(emoji: string) {
    if (selectedEmoji === emoji) {
      onEmojiSelect(null);
    } else {
      onEmojiSelect(emoji);
    }
  }

  return (
    <View className="px-4 pb-6" style={{ paddingTop: 12 }}>
      {/* Emoji Row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        overScrollMode="never"
        bounces={false}
        contentContainerStyle={styles.emojiScrollContent}
        className="py-2"
      >
        {EMOJIS.map((emoji) => {
          const isSelected = selectedEmoji === emoji;
          const containerClassName = isSelected
            ? 'min-h-[36px] min-w-[60px] items-center justify-center rounded-full bg-white px-3 py-2'
            : 'min-h-[36px] min-w-[60px] items-center justify-center rounded-full border border-white/20 bg-white/15 px-3 py-2';
          const textClassName = isSelected
            ? 'text-xl text-background'
            : 'text-xl text-white';

          return (
            <Pressable
              key={emoji}
              onPress={() => handleEmojiPress(emoji)}
              className="mx-1"
            >
              <View className={containerClassName}>
                <Text className={textClassName}>{emoji}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* For You | Following Tabs */}
      <View className="mt-4 flex-row items-center justify-center gap-2">
        <Pressable onPress={() => onTabSelect('suggest')}>
          <Text
            className="font-metropolis-semibold text-base"
            style={[
              styles.tabText,
              selectedTab === 'suggest'
                ? styles.tabTextSelected
                : styles.tabTextInactive,
            ]}
          >
            For You
          </Text>
        </Pressable>

        <Text className="text-white/50">|</Text>

        <Pressable onPress={() => onTabSelect('following')}>
          <Text
            className="font-metropolis-semibold text-base"
            style={[
              styles.tabText,
              selectedTab === 'following'
                ? styles.tabTextSelected
                : styles.tabTextInactive,
            ]}
          >
            Following
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emojiScrollContent: {
    paddingHorizontal: 4,
  },
  tabText: {
    letterSpacing: 0,
  },
  tabTextSelected: {
    color: '#FFFFFF',
  },
  tabTextInactive: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
});
