import { router } from 'expo-router';
import React, { useRef } from 'react';
import type { UseFormSetError } from 'react-hook-form';

import { useLogin } from '@/api/auth';
import { type FormType } from '@/components/login';
import { LoginForm, type LoginFormProps } from '@/components/login-form';
import { FocusAwareStatusBar } from '@/components/ui';
import { signIn } from '@/lib/auth';

export default function Login() {
  const setErrorRef = useRef<UseFormSetError<FormType> | null>(null);
  const { mutate: login, isPending } = useLogin();

  const handleSetErrorRef = (setError: UseFormSetError<FormType>) => {
    setErrorRef.current = setError;
  };

  const handleFieldErrors = (errors: Record<string, string[]>) => {
    // Map API field names to form field names if needed
    const fieldMapping: Record<string, keyof FormType> = {
      email_username_phone_number: 'email',
      password: 'password',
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

  const onSubmit: LoginFormProps['onSubmit'] = (data) => {
    login(
      {
        email_username_phone_number: data.email,
        password: data.password,
      },
      {
        onSuccess: (response) => {
          signIn({
            access: response.data.access_token,
            refresh: response.data.refresh_token,
            session_key: response.data.session_key,
          });
          router.replace('/');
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
      <LoginForm
        onSubmit={onSubmit}
        loading={isPending}
        onSetErrorRef={handleSetErrorRef}
      />
    </>
  );
}
