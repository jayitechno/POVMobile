import React from 'react';

import {
  AnimatedView,
  FocusAwareStatusBar,
  Switch,
  Text,
  View,
} from '@/components/ui';

type NotificationSetting = {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
};

export default function NotificationsScreen() {
  const [notificationSettings, setNotificationSettings] = React.useState<
    NotificationSetting[]
  >([
    {
      id: '1',
      title: 'Reels Likes',
      description: 'When someone likes your reel',
      enabled: true,
    },
    {
      id: '2',
      title: 'Post Comments',
      description: 'When someone comments on your post',
      enabled: true,
    },
    {
      id: '3',
      title: 'New Followers',
      description: 'When someone starts following you',
      enabled: false,
    },
    {
      id: '4',
      title: 'Direct Messages',
      description: 'When someone sends you a direct message',
      enabled: true,
    },
    {
      id: '5',
      title: 'Mentions & Tags',
      description: 'When someone mentions or tags you in a post',
      enabled: true,
    },
    {
      id: '6',
      title: 'Someone Follows You Back',
      description: 'When someone you follow starts following you back',
      enabled: false,
    },
    {
      id: '7',
      title: 'App Updates / Promotions',
      description: 'Updates and promotions from the app',
      enabled: false,
    },
  ]);

  const handleToggleNotification = (id: string) => {
    setNotificationSettings((prev) =>
      prev.map((setting) =>
        setting.id === id ? { ...setting, enabled: !setting.enabled } : setting
      )
    );
  };

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-background pt-4">
        {notificationSettings.map((setting, index) => (
          <AnimatedView key={setting.id} index={index}>
            <View className="my-1 flex-row items-start justify-between bg-[#121212] px-6 py-3">
              <View className="flex-1 pr-4">
                <Text className="text-base font-semibold text-white">
                  {setting.title}
                </Text>
                <Text className="mt-1 text-sm text-gray-400">
                  {setting.description}
                </Text>
              </View>
              <Switch
                testID={`notification-switch-${setting.id}`}
                checked={setting.enabled}
                onChange={() => handleToggleNotification(setting.id)}
                accessibilityLabel={`Toggle ${setting.title} notifications`}
              />
            </View>
          </AnimatedView>
        ))}
      </View>
    </>
  );
}
