import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import type { Control } from 'react-hook-form';

import { ControlledInput, Text, TouchableOpacity } from '@/components/ui';
import { eyeIcon } from '@/components/ui/colors';
import { translate } from '@/lib/i18n';

import { type FormType } from './form-types';

type LoginFieldsProps = {
  control: Control<FormType>;
};

export function LoginFields({ control }: LoginFieldsProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(true);
  const router = useRouter();

  const togglePasswordVisibility = () => setIsPasswordVisible((prev) => !prev);

  const handleForgotPasswordPress = () => {
    router.push('/forgot-password');
  };

  return (
    <>
      <ControlledInput
        testID="email-input"
        control={control}
        name="email"
        placeholder="xyz@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        label={translate('login.username')}
      />

      <ControlledInput
        testID="password-input"
        control={control}
        name="password"
        placeholder="*******"
        secureTextEntry={isPasswordVisible}
        label={translate('login.password')}
        rightIcon={
          isPasswordVisible ? (
            <Feather name="eye-off" size={20} color={eyeIcon} />
          ) : (
            <Feather name="eye" size={20} color={eyeIcon} />
          )
        }
        onRightIconPress={togglePasswordVisibility}
      />

      <TouchableOpacity
        className="bottom-2 self-end"
        onPress={handleForgotPasswordPress}
      >
        <Text className="font-metropolis-semibold text-purple">
          {translate('login.forgot_password')}
        </Text>
      </TouchableOpacity>
    </>
  );
}
