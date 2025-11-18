import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import type { SubmitHandler, UseFormSetError } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import * as z from 'zod';

import {
  AnimatedView,
  Button,
  colors,
  ControlledInput,
  Text,
  View,
} from '@/components/ui';
import { translate } from '@/lib/i18n';

const schema = z.object({
  email: z
    .string({
      required_error: translate('login.validation.email_required'),
    })
    .email(translate('login.validation.invalid_email')),
});

export type FormType = z.infer<typeof schema>;

export type ForgotPasswordFormProps = {
  onSubmit?: SubmitHandler<FormType>;
  loading?: boolean;
  onSetErrorRef?: (setError: UseFormSetError<FormType>) => void;
};

export function ForgotPasswordForm({
  // eslint-disable-next-line prettier/prettier
  onSubmit = () => { },
  loading = false,
  onSetErrorRef,
}: ForgotPasswordFormProps) {
  const { handleSubmit, control, setError } = useForm<FormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
    },
  });

  useEffect(() => {
    if (onSetErrorRef) {
      onSetErrorRef(setError);
    }
  }, [onSetErrorRef, setError]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior="padding"
    >
      <View className="flex-1 justify-between bg-background px-6">
        <View className="mt-2">
          <AnimatedView index={0}>
            <View>
              <Text className="mb-2 font-metropolis-semibold text-4xl text-gray_6">
                {translate('forgot_password.title')}
              </Text>
              <Text className="mb-8 text-base text-gray_5">
                {translate('forgot_password.subtitle')}
              </Text>
            </View>
          </AnimatedView>

          <AnimatedView index={1}>
            <ControlledInput
              testID="email-input"
              control={control}
              name="email"
              placeholder="xyz@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              label={translate('forgot_password.email_label')}
            />
          </AnimatedView>
        </View>
        <AnimatedView index={2}>
          <Button
            testID="forgot-password-button"
            label={translate('forgot_password.button')}
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            className="mt-10"
          />
        </AnimatedView>
      </View>
    </KeyboardAvoidingView>
  );
}
