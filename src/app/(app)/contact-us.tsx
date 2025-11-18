import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import React from 'react';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { z } from 'zod';

import { useContactUs } from '@/api/settings';
import {
  AnimatedView,
  Button,
  colors,
  ControlledInput,
  showErrorMessage,
  showSuccessMessage,
  View,
} from '@/components/ui';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  message: z.string().min(1, 'Message is required'),
});

type FormType = z.infer<typeof schema>;

export default function ContactUsScreen() {
  const { handleSubmit, control, reset } = useForm<FormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      message: '',
    },
  });

  const { mutate: contactUs, isPending } = useContactUs();

  const onSubmit = (data: FormType) => {
    contactUs(
      {
        name: data.name,
        email: data.email,
        message: data.message,
      },
      {
        onSuccess: (response) => {
          showSuccessMessage(response.message);
          reset();
          router.back();
        },
        onError: (error) => {
          const errorMessage =
            (error?.response?.data as any)?.message ||
            'Failed to send message. Please try again.';
          showErrorMessage(errorMessage);
        },
      }
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior="padding"
    >
      <View className="flex-1 bg-background">
        <View className="flex-1 px-6 pt-6">
          <AnimatedView index={0}>
            <ControlledInput
              testID="contact-name-input"
              control={control}
              name="name"
              placeholder="Enter your name"
              autoCapitalize="words"
              label="Name"
            />
          </AnimatedView>

          <AnimatedView index={1}>
            <ControlledInput
              testID="contact-email-input"
              control={control}
              name="email"
              placeholder="Enter your email address"
              keyboardType="email-address"
              autoCapitalize="none"
              label="Email"
            />
          </AnimatedView>

          <AnimatedView index={2}>
            <ControlledInput
              testID="contact-message-input"
              control={control}
              name="message"
              placeholder="Enter your message"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              label="Message"
              style={{ height: 100 }}
            />
          </AnimatedView>
        </View>

        <AnimatedView index={3}>
          <View className="p-6">
            <Button
              label="Send Message"
              onPress={handleSubmit(onSubmit)}
              testID="send-message-button"
              loading={isPending}
            />
          </View>
        </AnimatedView>
      </View>
    </KeyboardAvoidingView>
  );
}
