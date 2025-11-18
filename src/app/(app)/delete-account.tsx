import { router } from 'expo-router';
import React, { useState } from 'react';

import {
  AnimatedView,
  Button,
  FocusAwareStatusBar,
  Select,
  Text,
  View,
} from '@/components/ui';

const reasonOptions = [
  { label: 'Select a reason', value: '' },
  { label: 'Privacy concerns', value: 'privacy' },
  { label: 'Too much spam', value: 'spam' },
  { label: 'No longer interested', value: 'not_interested' },
  { label: 'Found better alternative', value: 'alternative' },
  { label: 'Technical issues', value: 'technical' },
  { label: 'Other', value: 'other' },
];

export default function DeleteAccount() {
  const [selectedReason, setSelectedReason] = useState<string | number>('');

  const onDeleteAccount = () => {
    // Handle delete account logic here
    console.log('Account deleted', { reason: selectedReason });
  };

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-background p-6">
        <View className="flex-1">
          <AnimatedView index={1}>
            <Text className="mb-4 text-center font-metropolis-semibold text-lg text-white">
              Are you sure you want to delete your account?
            </Text>
            <Text className="mb-8 text-center text-sm leading-6 text-white/70">
              Once deleted, your profile, posts, messages, and all data will be
              permanently removed. This action cannot be undone.
            </Text>
          </AnimatedView>

          <AnimatedView index={2}>
            <Select
              label="Reason for leaving"
              placeholder="Select a reason"
              options={reasonOptions}
              value={selectedReason}
              onSelect={setSelectedReason}
              testID="reason-select"
            />
          </AnimatedView>
        </View>

        <View>
          <AnimatedView index={3}>
            <Button
              testID="deactivate-account-button"
              label="Deactivate My Account"
              onPress={onDeleteAccount}
            />
            <Button
              testID="delete-account-button"
              label="Delete My Account"
              onPress={onDeleteAccount}
              className="bg-red-500"
            />
          </AnimatedView>
          <AnimatedView index={4}>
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
