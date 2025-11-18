/* eslint-disable react/no-unstable-nested-components */
import { Redirect, SplashScreen, Stack } from 'expo-router';
import React, { useCallback, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, Header } from '@/components/ui';
import { useAuth, useIsFirstTime } from '@/lib';

function StackConfiguration() {
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      edges={['bottom']}
    >
      <Stack
        screenOptions={{
          headerShown: true,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="story/[user-id]"
          options={{ animation: 'fade', headerShown: false }}
        />
        <Stack.Screen
          name="story-camera"
          options={{ animation: 'fade', headerShown: false }}
        />
        <Stack.Screen
          name="story-preview"
          options={{ animation: 'fade', headerShown: false }}
        />
        <Stack.Screen
          name="post-preview"
          options={{ animation: 'fade', headerShown: false }}
        />
        <Stack.Screen
          name="add-location"
          options={{ header: () => <Header title="Location" /> }}
        />
        <Stack.Screen
          name="tag-people"
          options={{ header: () => <Header title="Tag People" /> }}
        />
        <Stack.Screen name="tagged-posts" options={{ headerShown: false }} />
        <Stack.Screen
          name="unverify-account"
          options={{ header: () => <Header title="Unverify Account" /> }}
        />
        <Stack.Screen name="user-details" options={{ headerShown: false }} />
        <Stack.Screen name="user-profile" options={{ headerShown: false }} />
        <Stack.Screen
          name="contact-us"
          options={{ header: () => <Header title="Contact Us" /> }}
        />
        <Stack.Screen
          name="delete-account"
          options={{ header: () => <Header title="Delete Account" /> }}
        />
        <Stack.Screen
          name="edit-profile"
          options={{ header: () => <Header title="Edit Profile" /> }}
        />
        <Stack.Screen
          name="notifications"
          options={{ header: () => <Header title="Notifications" /> }}
        />
        <Stack.Screen
          name="privacy-policy"
          options={{ header: () => <Header title="Privacy Policy" /> }}
        />
        <Stack.Screen
          name="request-verification"
          options={{ header: () => <Header title="Request Verification" /> }}
        />
        <Stack.Screen
          name="blocked-accounts"
          options={{ header: () => <Header title="Blocked users" /> }}
        />
        <Stack.Screen
          name="change-password"
          options={{ header: () => <Header title="Change Password" /> }}
        />
        <Stack.Screen
          name="create-post"
          options={{ header: () => <Header title="Create Post" /> }}
        />
        <Stack.Screen
          name="posts"
          options={{
            header: () => <Header title="Posts" className="px-4 pb-4" />,
          }}
        />
        <Stack.Screen name="videos" options={{ headerShown: false }} />
        <Stack.Screen name="highlight" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen name="hashtag-posts" options={{ headerShown: false }} />
        <Stack.Screen name="chat-room" options={{ headerShown: false }} />
      </Stack>
    </SafeAreaView>
  );
}

export default function TabLayout() {
  const status = useAuth.use.status();
  const [isFirstTime] = useIsFirstTime();
  const hideSplash = useCallback(async () => {
    await SplashScreen.hideAsync();
  }, []);
  useEffect(() => {
    if (status !== 'idle') {
      setTimeout(() => {
        hideSplash();
      }, 1000);
    }
  }, [hideSplash, status]);

  if (isFirstTime) {
    return <Redirect href="/onboarding" />;
  }

  if (status === 'signOut') {
    return <Redirect href="/login" />;
  }

  return <StackConfiguration />;
}
