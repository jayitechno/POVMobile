import React, { type ReactNode } from 'react';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';

import { FocusAwareStatusBar, View } from '@/components/ui';

type OtpContainerProps = {
  children: ReactNode;
};

export function OtpContainer({ children }: OtpContainerProps) {
  return (
    <>
      <FocusAwareStatusBar />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <View className="flex-1 justify-between bg-background p-6">
          <View className="mt-12">{children}</View>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}
