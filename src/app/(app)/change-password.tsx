import { useRouter } from 'expo-router';
import React, { useRef } from 'react';
import type { UseFormSetError } from 'react-hook-form';

import { useChangePassword } from '@/api/auth';
import {
  ChangePasswordForm,
  type ChangePasswordFormProps,
  type FormType,
} from '@/components/change-password-form';
import { FocusAwareStatusBar, showSuccessMessage, View } from '@/components/ui';

export default function ChangePassword() {
  const router = useRouter();
  const setErrorRef = useRef<UseFormSetError<FormType> | null>(null);
  const { mutate: changePassword, isPending } = useChangePassword();

  const handleSetErrorRef = (setError: UseFormSetError<FormType>) => {
    setErrorRef.current = setError;
  };

  const handleFieldErrors = (errors: Record<string, string[]>) => {
    // Map API field names to form field names
    const fieldMapping: Record<string, keyof FormType> = {
      old_password: 'oldPassword',
      new_password: 'newPassword',
      confirm_password: 'confirmPassword',
      oldPassword: 'oldPassword',
      newPassword: 'newPassword',
      confirmPassword: 'confirmPassword',
    };

    // Set errors on specific fields
    Object.entries(errors).forEach(([field, messages]) => {
      const formField = fieldMapping[field] || (field as keyof FormType);
      if (setErrorRef.current && messages.length > 0) {
        setErrorRef.current(formField, {
          type: 'server',
          message: messages[0], // Use the first error message
        });
      }
    });
  };

  const onSubmit: ChangePasswordFormProps['onSubmit'] = (data) => {
    changePassword(
      {
        old_password: data.oldPassword,
        new_password: data.newPassword,
        confirm_password: data.confirmPassword,
      },
      {
        onSuccess: (response) => {
          showSuccessMessage(
            response?.message || 'Password changed successfully'
          );
          router.back();
        },
        onError: (error) => {
          const errorData = error?.response?.data as any;
          if (errorData?.errors) {
            handleFieldErrors(errorData.errors);
          }
        },
      }
    );
  };

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1">
        <ChangePasswordForm
          onSubmit={onSubmit}
          loading={isPending}
          onSetErrorRef={handleSetErrorRef}
        />
      </View>
    </>
  );
}
