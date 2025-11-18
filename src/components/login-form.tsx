import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import type { SubmitHandler, UseFormSetError } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';

import {
  type FormType,
  LoginFields,
  LoginHeader,
  schema,
  SocialButtons,
} from '@/components/login';
import { AnimatedView, Button, colors, View } from '@/components/ui';
import { translate } from '@/lib/i18n';

export type LoginFormProps = {
  onSubmit?: SubmitHandler<FormType>;
  loading?: boolean;
  onSetErrorRef?: (setError: UseFormSetError<FormType>) => void;
};

export function LoginForm({
  onSubmit = () => {
    return;
  },
  loading = false,
  onSetErrorRef,
}: LoginFormProps) {
  const { handleSubmit, control, setError } = useForm<FormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Expose setError function to parent component
  useEffect(() => {
    if (onSetErrorRef) {
      onSetErrorRef(setError);
    }
  }, [setError, onSetErrorRef]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior="padding"
    >
      <View className="flex-1 justify-between bg-background p-6">
        <View className="mt-12">
          <AnimatedView index={0}>
            <LoginHeader
              title1={translate('login.sign_in_to_your')}
              title2={translate('login.account')}
              subtitle={translate('login.enter_email_password')}
            />
          </AnimatedView>

          <AnimatedView index={1}>
            <LoginFields control={control} />
          </AnimatedView>

          <AnimatedView index={2}>
            <Button
              testID="login-button"
              label={translate('login.login_button')}
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              className="mt-10"
            />
          </AnimatedView>

          <AnimatedView index={3}>
            <SocialButtons />
          </AnimatedView>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
