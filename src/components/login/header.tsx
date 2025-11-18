import React from 'react';

import { Text, View } from '@/components/ui';

export type LoginHeaderProps = {
  title1: string;
  title2: string;
  subtitle: string;
};

export function LoginHeader({ title1, title2, subtitle }: LoginHeaderProps) {
  return (
    <View>
      <Text className="mb-1 font-metropolis-semibold text-4xl text-gray_6">
        {title1}
      </Text>
      <Text className="mb-3 font-metropolis-semibold text-4xl text-gray_6">
        {title2}
      </Text>
      <Text className="mb-8 text-base text-gray_5">{subtitle}</Text>
    </View>
  );
}
