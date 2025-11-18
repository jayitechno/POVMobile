import React from 'react';
import { Modal } from 'react-native';

import { Button, Text, View } from '@/components/ui';

type LogoutModalProps = {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
};

export function LogoutModal({
  visible,
  onConfirm,
  onCancel,
  loading = false,
}: LogoutModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View className="flex-1 items-center justify-center bg-black/50 px-6">
        <View className="w-full max-w-sm rounded-3xl bg-[#272727] px-6 pb-6 pt-12">
          <Text className="mb-3 text-center font-metropolis-semibold text-2xl text-white">
            Are you sure you want to log out?
          </Text>

          <Text className="my-4 text-center text-base leading-5 text-white/70">
            You will be logged out of your account and will need to log in again
            to access your content.
          </Text>

          <View className="space-y-3">
            <Button label="Logout" onPress={onConfirm} loading={loading} />
            <Button
              testID="cancel-button"
              label="Cancel"
              onPress={onCancel}
              className="h-10 self-center bg-transparent"
              disabled={loading}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
