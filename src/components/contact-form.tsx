import React from 'react';

import { Input } from '@/components/ui';

export type ContactFormData = {
  name: string;
  email: string;
  message: string;
};

type Props = {
  formData: ContactFormData;
  onInputChange: (field: keyof ContactFormData, value: string) => void;
};

export function ContactForm({ formData, onInputChange }: Props) {
  return (
    <>
      <Input
        label="Name"
        placeholder="Enter your name"
        value={formData.name}
        onChangeText={(value) => onInputChange('name', value)}
        autoCapitalize="words"
        testID="contact-name-input"
      />

      <Input
        label="Email"
        placeholder="Enter your email address"
        value={formData.email}
        onChangeText={(value) => onInputChange('email', value)}
        keyboardType="email-address"
        autoCapitalize="none"
        testID="contact-email-input"
      />

      <Input
        label="Message"
        placeholder="Enter your message"
        value={formData.message}
        onChangeText={(value) => onInputChange('message', value)}
        multiline
        numberOfLines={6}
        textAlignVertical="top"
        className="h-32"
        testID="contact-message-input"
      />
    </>
  );
}
