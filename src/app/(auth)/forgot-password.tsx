import { useRouter } from 'expo-router';
import React, { useRef } from 'react';
import type { UseFormSetError } from 'react-hook-form';

import { useForgotPassword } from '@/api/auth';
import {
  ForgotPasswordForm,
  type ForgotPasswordFormProps,
  type FormType,
} from '@/components/forgot-password-form';
import {
  colors,
  FocusAwareStatusBar,
  SafeAreaContainer,
} from '@/components/ui';

export default function ForgotPassword() {
  const router = useRouter();
  const setErrorRef = useRef<UseFormSetError<FormType> | null>(null);
  const { mutate: forgotPassword, isPending } = useForgotPassword();

  const handleSetErrorRef = (setError: UseFormSetError<FormType>) => {
    setErrorRef.current = setError;
  };

  const handleFieldErrors = (errors: Record<string, string[]>) => {
    // Map API field names to form field names
    const fieldMapping: Record<string, keyof FormType> = {
      email_phone_number: 'email',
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

  const onSubmit: ForgotPasswordFormProps['onSubmit'] = (data) => {
    forgotPassword(
      {
        email_phone_number: data.email,
      },
      {
        onSuccess: (response) => {
          if (response.success) {
            router.push({
              pathname: '/otp-verify',
              params: {
                source: 'forgot-password',
                user_id: response.data.user_id.toString(),
                email: response.data.email,
              },
            });
          }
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
        <ForgotPasswordForm
          onSubmit={onSubmit}
          loading={isPending}
          onSetErrorRef={handleSetErrorRef}
        />
      </SafeAreaContainer>
    </>
  );
}
