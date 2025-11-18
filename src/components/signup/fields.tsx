import { Entypo, Feather } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import type { Control } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { Alert } from 'react-native';

import { ControlledInput, Image, Pressable } from '@/components/ui';
import { Text, View } from '@/components/ui';
import { eyeIcon } from '@/components/ui/colors';
import useMediaPicker from '@/lib/hooks/use-media-picker';
import { translate } from '@/lib/i18n';
import { dummyUser, imagePick } from '@/lib/images';

import { type FormType } from './form-types';
import { TermsCheckbox as TermsCheckboxComponent } from './terms-checkbox';

type SignupFieldsProps = {
  control: Control<FormType>;
  onProfileImageChange?: (image: any) => void;
};

// Separate component for passwords to reduce main component size
function PasswordFields({ control }: { control: Control<FormType> }) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(true);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(true);

  const togglePasswordVisibility = () => setIsPasswordVisible((prev) => !prev);
  const toggleConfirmPasswordVisibility = () =>
    setIsConfirmPasswordVisible((prev) => !prev);

  return (
    <>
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

      <View className="bottom-2 mb-4 flex-row items-center gap-2">
        <Entypo name="info-with-circle" size={16} color="#9CA3AF" />
        <Text className="text-sm text-gray_5">
          {translate('reset_password.info_message')}
        </Text>
      </View>

      <ControlledInput
        testID="confirm-password-input"
        control={control}
        name="confirmPassword"
        placeholder="*******"
        secureTextEntry={isConfirmPasswordVisible}
        label={translate('login.confirm_password')}
        rightIcon={
          isConfirmPasswordVisible ? (
            <Feather name="eye-off" size={20} color={eyeIcon} />
          ) : (
            <Feather name="eye" size={20} color={eyeIcon} />
          )
        }
        onRightIconPress={toggleConfirmPasswordVisibility}
      />
    </>
  );
}

function TermsCheckbox({ control }: { control: Control<FormType> }) {
  return (
    <View className="mt-4">
      <Controller
        name="termsAccepted"
        control={control}
        defaultValue={false}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <TermsCheckboxComponent checked={value} onChange={onChange} />
            {error && (
              <Text className="mt-1 text-sm text-danger-400">
                {error.message}
              </Text>
            )}
          </>
        )}
      />
    </View>
  );
}

export function SignupFields({
  control,
  onProfileImageChange,
}: SignupFieldsProps) {
  const { media, pickImageWithLibrary, pickImageWithCamera, resetMedia } =
    useMediaPicker();
  const [profileImage, setProfileImage] = useState<any>(null);

  // Sync media state with local profile image state
  useEffect(() => {
    if (media && !Array.isArray(media)) {
      setProfileImage(media);
      onProfileImageChange?.(media);
    }
  }, [media, onProfileImageChange]);

  const showImagePickerOptions = () => {
    Alert.alert(
      'Select Profile Picture',
      'Choose how you want to add your profile picture',
      [
        {
          text: 'Camera',
          onPress: pickImageWithCamera,
        },
        {
          text: 'Photo Library',
          onPress: pickImageWithLibrary,
        },
        { text: 'Cancel', style: 'cancel' },
        ...(profileImage
          ? [
              {
                text: 'Remove Photo',
                onPress: () => {
                  setProfileImage(null);
                  resetMedia();
                  onProfileImageChange?.(null);
                },
                style: 'destructive' as const,
              },
            ]
          : []),
      ]
    );
  };

  return (
    <>
      <View className="relative my-6 self-center">
        <Image
          source={profileImage ? { uri: profileImage.uri } : dummyUser}
          contentFit="cover"
          className={`size-40 ${profileImage ? 'rounded-full' : ''}`}
        />
        <Pressable onPress={showImagePickerOptions}>
          <Image
            source={imagePick}
            className="absolute -bottom-10 -right-8 size-24"
          />
        </Pressable>
      </View>

      <ControlledInput
        testID="name-input"
        control={control}
        name="name"
        placeholder="Enter your name"
        autoCapitalize="words"
        label="Name"
      />

      <ControlledInput
        testID="username-input"
        control={control}
        name="username"
        placeholder="Enter your username"
        autoCapitalize="none"
        label="Username"
      />

      <ControlledInput
        testID="email-input"
        control={control}
        name="email"
        placeholder="xyz@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        label="Email"
      />

      <PasswordFields control={control} />

      <TermsCheckbox control={control} />
    </>
  );
}
