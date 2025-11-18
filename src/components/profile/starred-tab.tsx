import React from 'react';
import { View } from 'react-native';

import { Text } from '@/components/ui';

type StarredTabProps = {
  onStarredPostPress?: (post: any, index: number) => void;
};

export function StarredTab({
  onStarredPostPress: _onStarredPostPress,
}: StarredTabProps) {
  // Note: Currently there's no API endpoint for starred posts
  // This is a placeholder implementation
  // TODO: Implement starred posts API and integrate here

  return (
    <View className="min-h-[200px] items-center justify-center">
      <Text className="font-metropolis-medium text-lg text-white">
        POV Stars
      </Text>
      <Text className="mt-2 text-center text-sm text-white/60">
        POV Stars will appear here
      </Text>
    </View>
  );
}
