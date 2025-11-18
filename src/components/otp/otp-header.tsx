import React from 'react';

import { AnimatedView, Text, View } from '@/components/ui';
import { translate } from '@/lib/i18n';

type OtpHeaderProps = {
  title?: string;
  subtitle?: string;
};

export function OtpHeader({
  title = translate('otp.verification'),
  subtitle = translate('otp.enter_code'),
}: OtpHeaderProps) {
  return (
    <AnimatedView index={0}>
      <View className="mb-8">
        <Text className="font-metropolis-semibold text-4xl text-gray_6">
          {title}
        </Text>
        <Text className="mt-2 text-base text-gray_5">{subtitle}</Text>
      </View>
    </AnimatedView>
  );
}
