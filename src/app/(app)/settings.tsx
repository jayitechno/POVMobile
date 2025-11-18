import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { FlatList, type ListRenderItem } from 'react-native';

import { useLogout } from '@/api/auth';
import { LogoutModal } from '@/components/logout-modal';
import {
  FocusAwareStatusBar,
  Header,
  Image,
  Pressable,
  Text,
  View,
} from '@/components/ui';
import { signOut, useAuth } from '@/lib';
import { appNameLogo } from '@/lib/images';

type SettingItem = {
  id: string;
  title: string;
  onPress: () => void;
  isDestructive?: boolean;
};

const packageJSON = require('../../../package.json');

const getSettingsData = (showLogoutModal: () => void): SettingItem[] => [
  {
    id: '1',
    title: 'Contact us',
    onPress: () => router.push('/contact-us'),
  },
  {
    id: '2',
    title: 'Notifications',
    onPress: () => router.push('/notifications'),
  },
  {
    id: '3',
    title: 'Privacy Policy',
    onPress: () => router.push('/privacy-policy'),
  },
  {
    id: '4',
    title: 'Blocked accounts',
    onPress: () => router.push('/blocked-accounts'),
  },
  {
    id: '5',
    title: 'Change password',
    onPress: () => router.push('/change-password'),
  },
  {
    id: '6',
    title: 'Request Verification',
    onPress: () => router.push('/request-verification'),
  },
  {
    id: '7',
    title: 'Unverify Account',
    onPress: () => router.push('/unverify-account'),
  },
  {
    id: '8',
    title: 'Delete Account',
    onPress: () => router.push('/delete-account'),
  },
  {
    id: '9',
    title: 'Logout',
    onPress: showLogoutModal,
  },
];

const SettingItemComponent = ({ item }: { item: SettingItem }) => (
  <Pressable
    onPress={item.onPress}
    className="flex-row items-center justify-between px-6 py-4"
    accessibilityRole="button"
    accessibilityLabel={item.title}
  >
    <Text
      className={`text-base font-medium ${item.isDestructive ? 'text-red-500' : 'text-white'}`}
    >
      {item.title}
    </Text>
    <Feather
      name="chevron-right"
      size={20}
      color={item.isDestructive ? '#ef4444' : '#FFFFFF'}
    />
  </Pressable>
);

const ItemSeparator = () => <View className="mx-6 h-px bg-gray-800" />;

const FooterComponent = () => (
  <View className="items-center justify-center px-6 py-4">
    <Image source={appNameLogo} className="size-24" contentFit="contain" />
    <Text className="-mt-5 text-xs text-white">
      App Version {packageJSON.version}
    </Text>
  </View>
);

export default function SettingsScreen() {
  const token = useAuth.use.token();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const [isLogoutModalVisible, setIsLogoutModalVisible] = React.useState(false);

  const showLogoutModal = () => setIsLogoutModalVisible(true);
  const hideLogoutModal = () => setIsLogoutModalVisible(false);

  const settingsData = getSettingsData(showLogoutModal);

  const handleLogout = () => {
    if (token?.refresh && token?.session_key) {
      logout(
        {
          refresh_token: token.refresh,
          session_key: token.session_key,
        },
        {
          onSuccess: () => {
            hideLogoutModal();
            signOut();
          },
          onError: () => {
            // Even if API fails, sign out locally
            hideLogoutModal();
            signOut();
          },
        }
      );
    } else {
      // If tokens are not available, sign out locally
      hideLogoutModal();
      signOut();
    }
  };

  const renderItem: ListRenderItem<SettingItem> = ({ item }) => (
    <SettingItemComponent item={item} />
  );

  return (
    <>
      <FocusAwareStatusBar />
      <Header
        title="Settings"
        rightContent={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="share-button"
            hitSlop={16}
          >
            <View className="size-12 items-center justify-center rounded-2xl border border-headerBackBorder">
              <Feather name="share-2" size={22} color="#FFFFFF" />
            </View>
          </Pressable>
        }
      />
      <View className="flex-1 bg-background">
        <FlatList
          data={settingsData}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={ItemSeparator}
          ListFooterComponent={FooterComponent}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 5 }}
        />
      </View>

      <LogoutModal
        visible={isLogoutModalVisible}
        onConfirm={handleLogout}
        onCancel={hideLogoutModal}
        loading={isLoggingOut}
      />
    </>
  );
}
