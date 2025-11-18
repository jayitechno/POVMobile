import { Entypo, Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import type { SubmitHandler, UseFormSetError } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import * as z from 'zod';

import {
  AnimatedView,
  Button,
  ControlledInput,
  Text,
  View,
} from '@/components/ui';
import colors, { eyeIcon } from '@/components/ui/colors';
import { translate } from '@/lib/i18n';

const schema = z
  .object({
    password: z
      .string({
        required_error: translate('login.validation.password_required'),
      })
      .min(8, translate('reset_password.validation.password_min_length')),
    confirmPassword: z
      .string({
        required_error: translate('login.validation.password_required'),
      })
      .min(8, translate('reset_password.validation.password_min_length')),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: translate('reset_password.validation.passwords_dont_match'),
    path: ['confirmPassword'],
  });

export type FormType = z.infer<typeof schema>;

export type ResetPasswordFormProps = {
  onSubmit?: SubmitHandler<FormType>;
  loading?: boolean;
  onSetErrorRef?: (setError: UseFormSetError<FormType>) => void;
};

type ResetPasswordHeaderProps = {
  title: string;
  subtitle: string;
};

function ResetPasswordHeader({ title, subtitle }: ResetPasswordHeaderProps) {
  return (
    <AnimatedView index={0}>
      <View>
        <Text className="mb-1 font-metropolis-semibold text-4xl text-gray_6">
          {title}
        </Text>
        <Text className="mb-8 text-base text-gray_5">{subtitle}</Text>
      </View>
    </AnimatedView>
  );
}

type PasswordFieldProps = {
  control: any;
  isVisible: boolean;
  onToggleVisibility: () => void;
  name: string;
  label: string;
  testID: string;
  index: number;
};

function PasswordField({
  control,
  isVisible,
  onToggleVisibility,
  name,
  label,
  testID,
  index,
}: PasswordFieldProps) {
  return (
    <AnimatedView index={index}>
      <ControlledInput
        testID={testID}
        control={control}
        name={name}
        placeholder="*******"
        secureTextEntry={isVisible}
        label={label}
        rightIcon={
          isVisible ? (
            <Feather name="eye-off" size={20} color={eyeIcon} />
          ) : (
            <Feather name="eye" size={20} color={eyeIcon} />
          )
        }
        onRightIconPress={onToggleVisibility}
      />
    </AnimatedView>
  );
}

export function ResetPasswordForm({
  onSubmit = () => {},
  loading = false,
  onSetErrorRef,
}: ResetPasswordFormProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(true);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(true);

  const { handleSubmit, control, setError } = useForm<FormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (onSetErrorRef) {
      onSetErrorRef(setError);
    }
  }, [setError, onSetErrorRef]);

  const togglePasswordVisibility = () => setIsPasswordVisible((prev) => !prev);
  const toggleConfirmPasswordVisibility = () =>
    setIsConfirmPasswordVisible((prev) => !prev);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior="padding"
    >
      <View className="flex-1 justify-between bg-background p-6">
        <View className="mt-2">
          <ResetPasswordHeader
            title={translate('reset_password.title')}
            subtitle={translate('reset_password.subtitle')}
          />

          <PasswordField
            control={control}
            isVisible={isPasswordVisible}
            onToggleVisibility={togglePasswordVisibility}
            name="password"
            label={translate('reset_password.new_password')}
            testID="password-input"
            index={1}
          />

          <AnimatedView index={2}>
            <View className="bottom-2 mb-8 flex-row items-center gap-2">
              <Entypo name="info-with-circle" size={16} color="#9CA3AF" />
              <Text className="text-sm text-gray_5">
                {translate('reset_password.info_message')}
              </Text>
            </View>
          </AnimatedView>

          <PasswordField
            control={control}
            isVisible={isConfirmPasswordVisible}
            onToggleVisibility={toggleConfirmPasswordVisibility}
            name="confirmPassword"
            label={translate('reset_password.confirm_password')}
            testID="confirm-password-input"
            index={3}
          />
        </View>

        <AnimatedView index={4}>
          <Button
            testID="save-password-button"
            label={translate('reset_password.button')}
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            className="mt-10"
          />
        </AnimatedView>
      </View>
    </KeyboardAvoidingView>
  );
}
