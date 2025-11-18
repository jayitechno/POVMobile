import { Link } from 'expo-router';
import React from 'react';

import { Image, Pressable, Text, View } from '@/components/ui';
import { translate } from '@/lib/i18n';
import { appleLogin, googleLogin } from '@/lib/images';

export function SocialButtons() {
  return (
    <>
      <View className="mt-6 flex-row items-center">
        <View className="h-px flex-1 bg-gray_2" />
        <Text className="mx-4 text-white">{translate('login.or')}</Text>
        <View className="h-px flex-1 bg-gray_2" />
      </View>

      <Pressable className="mt-8">
        <Image
          source={googleLogin}
          className="h-16 w-full"
          contentFit="contain"
        />
      </Pressable>
      <Pressable className="mt-4">
        <Image
          source={appleLogin}
          className="h-16 w-full"
          contentFit="contain"
        />
      </Pressable>
      <View className="mt-6 items-center">
        <Text className="text-gray_5">
          {translate('login.no_account')}{' '}
          <Link href="/signup">
            <Text className="font-metropolis-semibold text-purple">
              {translate('login.sign_up')}
            </Text>
          </Link>
        </Text>
      </View>
    </>
  );
}
