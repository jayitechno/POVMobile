import { Entypo } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { type Control, useForm, type UseFormSetValue } from 'react-hook-form';
import { Alert, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { z } from 'zod';

import { useEditProfile, useGetProfile } from '@/api/profile';
import {
  AnimatedView,
  Button,
  colors,
  ControlledInput,
  FocusAwareStatusBar,
  Image,
  showSuccessMessage,
  Text,
} from '@/components/ui';
import useMediaPicker from '@/lib/hooks/use-media-picker';
import { selectImage } from '@/lib/images';

const schema = z.object({
  name: z
    .string()
    .min(3, 'Name must be at least 3 characters')
    .max(30, 'Name cannot exceed 30 characters')
    .regex(
      /^[a-zA-Z\s'-]+$/,
      'Name can only contain letters, spaces, hyphens, and apostrophes'
    ),
  bio: z.string().max(150, 'Bio cannot exceed 150 characters').optional(),
  link: z.string().optional(),
  username: z.string().refine(
    (username) => {
      if (!username) {
        return false;
      }
      if (username.length < 3) {
        return false;
      }
      if (username.length > 20) {
        return false;
      }
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return false;
      }
      return true;
    },
    (username) => {
      if (!username) {
        return { message: 'Username cannot be empty' };
      }
      if (username.length < 3) {
        return { message: 'Username must be at least 3 characters long' };
      }
      if (username.length > 20) {
        return { message: 'Username must be at most 20 characters long' };
      }
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return {
          message:
            'Username can only contain letters, numbers, and underscores',
        };
      }
      return { message: 'Invalid username' };
    }
  ),
});

type FormType = z.infer<typeof schema>;

type ProfilePhotoSectionProps = {
  onProfileImageChange: (image: any) => void;
  currentImage?: string | null;
};

function ProfilePhotoSection({
  onProfileImageChange,
  currentImage,
}: ProfilePhotoSectionProps) {
  const { media, pickImageWithLibrary, pickImageWithCamera, resetMedia } =
    useMediaPicker();
  const [profileImage, setProfileImage] = useState<any>(null);

  React.useEffect(() => {
    if (media && !Array.isArray(media)) {
      setProfileImage(media);
      onProfileImageChange(media);
    }
  }, [media, onProfileImageChange]);

  const showImagePickerOptions = () => {
    Alert.alert(
      'Select Profile Picture',
      'Choose how you want to update your profile picture',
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
                  onProfileImageChange(null);
                },
                style: 'destructive' as const,
              },
            ]
          : []),
      ]
    );
  };

  return (
    <AnimatedView index={0}>
      <View className="mb-4 items-center">
        <View className="relative mb-4">
          <Image
            source={{
              uri: profileImage
                ? profileImage.uri
                : currentImage || 'https://i.pravatar.cc/150?img=25',
            }}
            className="size-36 rounded-full opacity-40"
          />
          <TouchableOpacity
            className="absolute top-5 size-36 items-center justify-center rounded-full"
            onPress={showImagePickerOptions}
          >
            <Image source={selectImage} className="size-24" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={showImagePickerOptions}
          className="items-center"
        >
          <Text className="text-center font-metropolis-medium text-lg text-purple">
            Change Photo
          </Text>
        </TouchableOpacity>
      </View>
    </AnimatedView>
  );
}

type FormFieldsProps = {
  control: Control<FormType>;
  setValue: UseFormSetValue<FormType>;
};

function FormFields({ control, setValue }: FormFieldsProps) {
  const clearField = (fieldName: keyof FormType) => {
    setValue(fieldName, '');
  };

  return (
    <>
      <AnimatedView index={1}>
        <ControlledInput
          testID="edit-profile-name-input"
          control={control}
          name="name"
          placeholder="Enter your name"
          autoCapitalize="words"
          label="Name"
          rightIcon={<Entypo name="cross" size={18} color={colors.white} />}
          onRightIconPress={() => clearField('name')}
        />
      </AnimatedView>

      <AnimatedView index={2}>
        <ControlledInput
          testID="edit-profile-username-input"
          control={control}
          name="username"
          placeholder="Enter your username"
          autoCapitalize="none"
          label="Username"
          rightIcon={<Entypo name="cross" size={18} color={colors.white} />}
          onRightIconPress={() => clearField('username')}
        />
      </AnimatedView>

      <AnimatedView index={3}>
        <ControlledInput
          testID="edit-profile-bio-input"
          control={control}
          name="bio"
          placeholder="Tell us about yourself"
          multiline
          numberOfLines={4}
          label="Bio"
          style={{
            height: 100,
            textAlignVertical: 'top',
          }}
          rightIcon={
            <Entypo
              name="cross"
              size={18}
              color={colors.white}
              style={{ position: 'absolute', right: 0, top: 10 }}
            />
          }
          onRightIconPress={() => clearField('bio')}
        />
      </AnimatedView>

      <AnimatedView index={4}>
        <View className="mb-8">
          <ControlledInput
            testID="edit-profile-link-input"
            control={control}
            name="link"
            placeholder="Add a link"
            autoCapitalize="none"
            keyboardType="url"
            label="Add Link"
            style={{
              height: 100,
              textAlignVertical: 'top',
            }}
            rightIcon={
              <Entypo
                name="cross"
                size={18}
                color={colors.white}
                style={{ position: 'absolute', right: 0, top: 10 }}
              />
            }
            onRightIconPress={() => clearField('link')}
          />
        </View>
      </AnimatedView>
    </>
  );
}

export default function EditProfile() {
  const queryClient = useQueryClient();
  const [profileImage, setProfileImage] = useState<any>(null);
  const { data: profileData } = useGetProfile();
  const currentProfile = profileData?.data?.data;

  const { handleSubmit, control, setError, reset, setValue } =
    useForm<FormType>({
      resolver: zodResolver(schema),
      defaultValues: {
        name: '',
        username: '',
        bio: '',
        link: '',
      },
    });

  // Pre-fill form with current profile data
  useEffect(() => {
    if (currentProfile) {
      reset({
        name: currentProfile.name || '',
        username: currentProfile.username || '',
        bio: currentProfile.bio || '',
        link: currentProfile.website_link || '',
      });
    }
  }, [currentProfile, reset]);

  const { mutate: editProfile, isPending } = useEditProfile();

  const handleProfileImageChange = (image: any) => {
    setProfileImage(image);
  };

  const handleFieldErrors = (errors: Record<string, string[]>) => {
    const fieldMapping: Record<string, keyof FormType> = {
      name: 'name',
      username: 'username',
      bio: 'bio',
      website_link: 'link',
    };

    Object.entries(errors).forEach(([field, messages]) => {
      const formField = fieldMapping[field];
      if (formField && messages.length > 0) {
        setError(formField, {
          type: 'server',
          message: messages[0],
        });
      }
    });
  };

  const onSubmit = async (data: FormType) => {
    try {
      let processedProfileImage = null;
      if (profileImage && profileImage.uri) {
        processedProfileImage = {
          uri: profileImage.uri,
          type: profileImage.mimeType || 'image/jpeg',
          name: profileImage.fileName || 'profile_image.jpg',
        } as any;
      }

      const editProfileData = {
        name: data.name,
        username: data.username,
        bio: data.bio || '',
        website_link: data.link || '',
        profile_image: processedProfileImage,
      };

      editProfile(editProfileData, {
        onSuccess: (response) => {
          showSuccessMessage(response.message);
          router.back();
          queryClient.invalidateQueries({ queryKey: ['profile'] });
        },
        onError: (error) => {
          const errorData = error?.response?.data as any;
          if (errorData?.errors) {
            handleFieldErrors(errorData.errors);
          }
        },
      });
    } catch (error) {
      console.log('Error saving profile:', error);
    }
  };

  return (
    <>
      <FocusAwareStatusBar />
      <KeyboardAwareScrollView
        contentContainerStyle={{
          flexGrow: 1,
          backgroundColor: colors.background,
        }}
        keyboardShouldPersistTaps="handled"
        overScrollMode="never"
      >
        <View className="flex-1 bg-background px-6 pb-6">
          <ProfilePhotoSection
            onProfileImageChange={handleProfileImageChange}
            currentImage={currentProfile?.profile_image}
          />
          <FormFields control={control} setValue={setValue} />
          <View className="flex-1" />
          <AnimatedView index={5}>
            <Button
              label="Save Changes"
              onPress={handleSubmit(onSubmit)}
              loading={isPending}
            />
          </AnimatedView>
        </View>
      </KeyboardAwareScrollView>
    </>
  );
}
