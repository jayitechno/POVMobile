import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import type { SubmitHandler, UseFormSetError } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import * as z from 'zod';

import { AnimatedView, Button, ControlledInput, View } from '@/components/ui';
import colors, { eyeIcon } from '@/components/ui/colors';

const schema = z
  .object({
    oldPassword: z.string().superRefine((val, ctx) => {
      if (!val || val.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Current password cannot be empty',
        });
        return;
      }
    }),
    newPassword: z.string().superRefine((val, ctx) => {
      if (!val || val.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'New password cannot be empty',
        });
        return;
      }

      if (val.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Password must be at least 8 characters long',
        });
        return;
      }

      if (val.length > 20) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Password must be at most 20 characters long',
        });
        return;
      }

      const missingRequirements = [];
      if (!/[a-z]/.test(val)) missingRequirements.push('1 lowercase letter');
      if (!/[A-Z]/.test(val)) missingRequirements.push('1 uppercase letter');
      if (!/[0-9]/.test(val)) missingRequirements.push('1 number');
      if (!/[^a-zA-Z0-9]/.test(val))
        missingRequirements.push('1 special character');

      if (missingRequirements.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Password must contain at least ${missingRequirements.join(', ')}`,
        });
      }
    }),
    confirmPassword: z.string().superRefine((val, ctx) => {
      if (!val || val.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Confirm password cannot be empty',
        });
        return;
      }
    }),
  })
  .superRefine((data, ctx) => {
    if (data.confirmPassword && data.newPassword !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords don't match",
        path: ['confirmPassword'],
      });
    }
  });

export type FormType = z.infer<typeof schema>;

export type ChangePasswordFormProps = {
  onSubmit?: SubmitHandler<FormType>;
  loading?: boolean;
  onSetErrorRef?: (setError: UseFormSetError<FormType>) => void;
};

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

export function ChangePasswordForm({
  // eslint-disable-next-line prettier/prettier
  onSubmit = () => { },
  loading = false,
  onSetErrorRef,
}: ChangePasswordFormProps) {
  const [isOldPasswordVisible, setIsOldPasswordVisible] = useState(true);
  const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(true);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(true);

  const { handleSubmit, control, setError } = useForm<FormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (onSetErrorRef) {
      onSetErrorRef(setError);
    }
  }, [setError, onSetErrorRef]);

  const toggleOldPasswordVisibility = () =>
    setIsOldPasswordVisible((prev) => !prev);
  const toggleNewPasswordVisibility = () =>
    setIsNewPasswordVisible((prev) => !prev);
  const toggleConfirmPasswordVisibility = () =>
    setIsConfirmPasswordVisible((prev) => !prev);

  return (
    <>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.background }}
        behavior="padding"
      >
        <View className="flex-1 p-6">
          <PasswordField
            control={control}
            isVisible={isOldPasswordVisible}
            onToggleVisibility={toggleOldPasswordVisibility}
            name="oldPassword"
            label="Current Password"
            testID="old-password-input"
            index={1}
          />

          <PasswordField
            control={control}
            isVisible={isNewPasswordVisible}
            onToggleVisibility={toggleNewPasswordVisibility}
            name="newPassword"
            label="New Password"
            testID="new-password-input"
            index={2}
          />

          <PasswordField
            control={control}
            isVisible={isConfirmPasswordVisible}
            onToggleVisibility={toggleConfirmPasswordVisibility}
            name="confirmPassword"
            label="Confirm New Password"
            testID="confirm-password-input"
            index={3}
          />
          <View className="flex-1" />
          <AnimatedView index={4}>
            <Button
              testID="change-password-button"
              label="Update Password"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
            />
          </AnimatedView>
          <AnimatedView index={5}>
            <Button
              testID="change-password-button"
              label="Cancel"
              onPress={() => router.back()}
              className="h-10 self-center bg-transparent align-middle"
            />
          </AnimatedView>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}
