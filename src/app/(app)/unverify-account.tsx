import { router } from 'expo-router';
import React from 'react';

import {
  AnimatedView,
  Button,
  FocusAwareStatusBar,
  Image,
  Text,
  View,
} from '@/components/ui';
import { caution } from '@/lib/images';

export default function UnverifyAccount() {
  const onUnverify = () => {
    // Handle unverify logic here
    console.log('Account unverified');
  };

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-background p-6">
        <View className="flex-1 items-center ">
          <AnimatedView index={1}>
            <View className="mb-6 ">
              <Image source={caution} className="size-16" />
            </View>
            <Text className="text-left text-base leading-6 text-white">
              Are you sure you want to remove your verification badge? This
              action cannot be undone.
            </Text>
          </AnimatedView>
        </View>

        <View>
          <AnimatedView index={2}>
            <Button
              testID="unverify-button"
              label="Unverify"
              onPress={onUnverify}
            />
          </AnimatedView>
          <AnimatedView index={3}>
            <Button
              testID="cancel-button"
              label="Cancel"
              onPress={() => router.back()}
              className="h-10 self-center bg-transparent"
            />
          </AnimatedView>
        </View>
      </View>
    </>
  );
}
