import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import React, { useEffect } from 'react';
import type { SubmitHandler, UseFormSetError } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import { type FormType, schema, SignupFields } from '@/components/signup';
import { AnimatedView, Button, colors, Text, View } from '@/components/ui';
import { translate } from '@/lib/i18n';

export type SignupFormProps = {
  onSubmit?: SubmitHandler<FormType>;
  onProfileImageChange?: (image: any) => void;
  loading?: boolean;
  onSetErrorRef?: (setError: UseFormSetError<FormType>) => void;
};

export function SignupForm({
  onSubmit = () => {
    return;
  },
  onProfileImageChange,
  loading = false,
  onSetErrorRef,
}: SignupFormProps) {
  const { handleSubmit, control, setError } = useForm<FormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      profile_image: null,
      termsAccepted: false,
    },
  });

  // Expose setError function to parent component
  useEffect(() => {
    if (onSetErrorRef) {
      onSetErrorRef(setError);
    }
  }, [setError, onSetErrorRef]);

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{
        flexGrow: 1,
        backgroundColor: colors.background,
      }}
      keyboardShouldPersistTaps="handled"
      overScrollMode="never"
      bounces={false}
    >
      <View className="flex-1 justify-between bg-background px-6 py-2 pb-10">
        <AnimatedView index={0}>
          <View>
            <Text className="font-metropolis-semibold text-4xl text-gray_6">
              {translate('signup.title')}
            </Text>
            <Text className="text-base text-gray_5">
              {translate('signup.subtitle')}
            </Text>
          </View>
        </AnimatedView>

        <AnimatedView index={1}>
          <SignupFields
            control={control}
            onProfileImageChange={onProfileImageChange}
          />
        </AnimatedView>

        <AnimatedView index={2}>
          <Button
            testID="signup-button"
            label={translate('signup.button')}
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            className="mt-12"
          />
          <View className="my-6 items-center">
            <Text className="text-gray_5">
              {translate('signup.already_have_account')}{' '}
              <Link href="/login">
                <Text className="font-metropolis-semibold text-purple">
                  {translate('signup.log_in')}
                </Text>
              </Link>
            </Text>
          </View>
        </AnimatedView>
      </View>
    </KeyboardAwareScrollView>
  );
}
