import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';

import { FocusAwareStatusBar, Image, View } from '@/components/ui';
import { congratulationImage } from '@/lib/images';

export default function CongratulationScreen() {
  const router = useRouter();

  useEffect(() => {
    setTimeout(() => {
      router.replace('/(app)');
    }, 2000);
  }, [router]);

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Image
          source={congratulationImage}
          className="size-full"
          contentFit="contain"
        />
      </View>
    </>
  );
}
