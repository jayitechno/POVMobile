import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Text, View } from '@/components/ui';

type EmojiItem = {
  id: string;
  emoji: string;
  label: string;
};

const emojiData: EmojiItem[] = [
  { id: '1', emoji: '😂', label: 'Face with Tears of Joy' },
  { id: '2', emoji: '❤️', label: 'Red Heart' },
  { id: '3', emoji: '🤔', label: 'Thinking Face' },
  { id: '4', emoji: '😭', label: 'Loudly Crying Face' },
  { id: '5', emoji: '🙌', label: 'Raising Hands' },
  { id: '6', emoji: '🔥', label: 'Fire' },
  { id: '7', emoji: '💯', label: 'Hundred Points' },
  { id: '8', emoji: '✨', label: 'Sparkles' },
  { id: '9', emoji: '👍', label: 'Thumbs Up' },
  { id: '10', emoji: '🎉', label: 'Party Popper' },
];

type Props = {
  onEmojiSelect?: (emoji: EmojiItem | null) => void;
  selectedEmojiId?: string | null;
};

export function SelectableEmojiRow({ onEmojiSelect, selectedEmojiId }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(
    selectedEmojiId || null
  );

  const handleEmojiPress = (emoji: EmojiItem) => {
    const newSelectedId = selectedId === emoji.id ? null : emoji.id;
    setSelectedId(newSelectedId);
    onEmojiSelect?.(newSelectedId ? emoji : null);
  };

  return (
    <View className="pb-6">
      <Text className="mb-2 font-metropolis-medium text-lg text-white">
        Select post type
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        overScrollMode="never"
      >
        {emojiData.map((emoji) => {
          const isSelected = selectedId === emoji.id;
          return (
            <Pressable
              key={emoji.id}
              onPress={() => handleEmojiPress(emoji)}
              className="mx-1"
            >
              <View
                style={[
                  styles.emojiBackground,
                  isSelected && styles.selectedEmojiBackground,
                ]}
              >
                <Text style={styles.emojiText}>{emoji.emoji}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  emojiBackground: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 2,
    minWidth: 30,
    minHeight: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  selectedEmojiBackground: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 2,
    borderColor: 'white',
  },
  emojiText: {
    fontSize: 20,
    lineHeight: 32,
  },
});
