import { router } from 'expo-router';
import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';

import type { Highlight } from '@/api/profile/types';
import { Image, Text } from '@/components/ui';

type HighlightsSectionProps = {
  highlights: Highlight[];
  userId?: number; // Optional userId for other users' highlights
};

export function HighlightsSection({
  highlights,
  userId,
}: HighlightsSectionProps) {
  const handleHighlightPress = (highlight: Highlight) => {
    router.push({
      pathname: '/(app)/highlight',
      params: {
        highlightId: highlight.id.toString(),
        ...(userId && { userId: userId.toString() }),
      },
    });
  };

  if (!highlights || highlights.length === 0) return;

  return (
    <View className="mb-4">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 12 }}
        className="flex-row"
        overScrollMode="never"
      >
        {/* Existing Highlights */}
        {highlights.map((highlight) => {
          return (
            <TouchableOpacity
              key={highlight.id}
              className="mr-6 w-20 items-center"
              onPress={() => handleHighlightPress(highlight)}
            >
              <View className="size-20 items-center justify-center overflow-hidden rounded-full border-2 border-white/30 p-[2px]">
                <Image
                  source={{ uri: highlight.thumbnail }}
                  className="size-full rounded-full"
                  contentFit="cover"
                />
              </View>
              <Text
                className="mt-2 w-full text-center font-metropolis-medium text-xs text-white/70"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {highlight.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
