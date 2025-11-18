import { Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { Platform, StatusBar } from 'react-native';

import { colors, Header } from '@/components/ui';

export default function AuthLayout() {
  useEffect(() => {
    if (Platform.OS === 'android') {
      StatusBar.setTranslucent(true);
      StatusBar.setBarStyle('light-content');
    }
  }, []);

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="signup" options={{ header: () => <Header /> }} />
      <Stack.Screen
        name="forgot-password"
        options={{ header: () => <Header /> }}
      />
      <Stack.Screen name="otp-verify" options={{ header: () => <Header /> }} />
      <Stack.Screen
        name="reset-password"
        options={{ header: () => <Header /> }}
      />
      <Stack.Screen name="congratulation" options={{ headerShown: false }} />
    </Stack>
  );
}
