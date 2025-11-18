import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef } from 'react';
import type { UseFormSetError } from 'react-hook-form';

import { useResetPassword } from '@/api/auth';
import {
  type FormType,
  ResetPasswordForm,
  type ResetPasswordFormProps,
} from '@/components/reset-password-form';
import {
  colors,
  FocusAwareStatusBar,
  SafeAreaContainer,
  showSuccessMessage,
} from '@/components/ui';

export default function ResetPassword() {
  const router = useRouter();
  const { user_id } = useLocalSearchParams<{
    user_id: string;
  }>();

  const setErrorRef = useRef<UseFormSetError<FormType> | null>(null);
  const { mutate: resetPassword, isPending } = useResetPassword();

  const handleSetErrorRef = (setError: UseFormSetError<FormType>) => {
    setErrorRef.current = setError;
  };

  const handleFieldErrors = (errors: Record<string, string[]>) => {
    // Map API field names to form field names if needed
    const fieldMapping: Record<string, keyof FormType> = {
      new_password: 'password',
      confirm_password: 'confirmPassword',
      password: 'password',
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

  const onSubmit: ResetPasswordFormProps['onSubmit'] = (data) => {
    resetPassword(
      {
        user_id: parseInt(user_id),
        new_password: data.password,
        confirm_password: data.confirmPassword,
      },
      {
        onSuccess: (response) => {
          console.log(response);
          showSuccessMessage(
            response?.message || 'Password reset successfully'
          );
          // Navigate to login after successful password reset
          router.push('/login');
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
      <SafeAreaContainer
        style={{ flex: 1, backgroundColor: colors.background }}
        edges={['bottom']}
      >
        <ResetPasswordForm
          onSubmit={onSubmit}
          loading={isPending}
          onSetErrorRef={handleSetErrorRef}
        />
      </SafeAreaContainer>
    </>
  );
}
