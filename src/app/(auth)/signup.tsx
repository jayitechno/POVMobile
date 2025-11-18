import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import type { UseFormSetError } from 'react-hook-form';

import { type SignupRequest, useSignup } from '@/api/auth';
import { type FormType } from '@/components/signup';
import { SignupForm, type SignupFormProps } from '@/components/signup-form';
import {
  colors,
  FocusAwareStatusBar,
  SafeAreaContainer,
} from '@/components/ui';

export default function Signup() {
  const [profileImage, setProfileImage] = useState<any>(null);
  const setErrorRef = useRef<UseFormSetError<FormType> | null>(null);

  const { mutate: signup, isPending } = useSignup();

  const handleProfileImageChange = (image: any) => {
    setProfileImage(image);
  };

  const handleSetErrorRef = (setError: UseFormSetError<FormType>) => {
    setErrorRef.current = setError;
  };

  const handleFieldErrors = (errors: Record<string, string[]>) => {
    // Map API field names to form field names if needed
    const fieldMapping: Record<string, keyof FormType> = {
      email: 'email',
      username: 'username',
      name: 'name',
      password: 'password',
    };

    // Set errors on specific fields
    Object.entries(errors).forEach(([field, messages]) => {
      const formField = fieldMapping[field];
      if (formField && setErrorRef.current && messages.length > 0) {
        setErrorRef.current(formField, {
          type: 'server',
          message: messages[0], // Use the first error message
        });
      }
    });
  };

  const onSubmit: SignupFormProps['onSubmit'] = (data) => {
    let processedProfileImage = null;
    if (profileImage && profileImage.uri) {
      processedProfileImage = {
        uri: profileImage.uri,
        type: profileImage.mimeType || 'image/jpeg',
        name: profileImage.fileName || 'profile_image.jpg',
      } as any;
    }

    // Transform form data to match API requirements
    const signupData: SignupRequest = {
      name: data.name,
      username: data.username,
      email: data.email,
      password: data.password,
      confirm_password: data.confirmPassword,
      is_terms_and_condition_accepted: data.termsAccepted,
      profile_image: processedProfileImage,
    };

    signup(signupData, {
      onSuccess: (response) => {
        console.log('--->', response);
        router.push({
          pathname: '/otp-verify',
          params: {
            source: 'signup',
            user_id: response.data.user_id.toString(),
            email: response.data.email,
          },
        });
      },
      onError: (error) => {
        console.log('--->', error);
        const errorData = error?.response?.data as any;
        if (errorData?.errors) {
          handleFieldErrors(errorData.errors);
        }
      },
    });
  };

  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaContainer
        style={{ flex: 1, backgroundColor: colors.background }}
        edges={['bottom']}
      >
        <SignupForm
          loading={isPending}
          onSubmit={onSubmit}
          onProfileImageChange={handleProfileImageChange}
          onSetErrorRef={handleSetErrorRef}
        />
      </SafeAreaContainer>
    </>
  );
}
