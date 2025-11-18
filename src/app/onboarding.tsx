import { ImageBackground } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, FocusAwareStatusBar } from '@/components/ui';
import { useIsFirstTime } from '@/lib/hooks';
import { translate } from '@/lib/i18n';
import { onBoardingImage } from '@/lib/images';

export default function Onboarding() {
  const [_, setIsFirstTime] = useIsFirstTime();
  const router = useRouter();
  const inset = useSafeAreaInsets();
  useEffect(() => {
    if (Platform.OS === 'android') {
      StatusBar.setTranslucent(true);
      StatusBar.setBarStyle('light-content');
    }
  }, []);

  return (
    <>
      <FocusAwareStatusBar />
      <ImageBackground
        source={onBoardingImage}
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          paddingBottom: inset.bottom,
          paddingHorizontal: 20,
        }}
      >
        <Button
          label={translate('onboarding.get_started')}
          onPress={() => {
            setIsFirstTime(false);
            router.replace('/login');
          }}
        />
      </ImageBackground>
    </>
  );
}
