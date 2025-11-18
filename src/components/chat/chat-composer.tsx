import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { colors } from '@/components/ui';

type ChatComposerProps = {
  text: string;
  onTextChanged: (text: string) => void;
  onSend: () => void;
  onCameraPress?: () => void;
  placeholder?: string;
};

export function ChatComposer({
  text,
  onTextChanged,
  onSend,
  onCameraPress,
  placeholder = 'Type Here...',
}: ChatComposerProps) {
  return (
    <View className="flex-row items-center bg-background px-4 py-3">
      {/* Camera Button */}
      <Pressable
        onPress={onCameraPress}
        className="bg-purple-500 mr-3 size-12 items-center justify-center rounded-full"
        accessibilityRole="button"
        accessibilityLabel="Camera"
      >
        <Ionicons name="camera" size={20} color="#FFFFFF" />
      </Pressable>

      {/* Input Field with Send Button */}
      <View className="flex-1 flex-row items-center rounded-2xl bg-gray-700 px-4 py-3">
        <TextInput
          value={text}
          onChangeText={onTextChanged}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          className="flex-1 font-metropolis-regular text-base text-white"
          multiline
          maxLength={1000}
        />

        {/* Send Button */}
        <Pressable
          onPress={onSend}
          className="ml-2 size-8 items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel="Send message"
        >
          <Ionicons name="send" size={18} color={colors.purple} />
        </Pressable>
      </View>
    </View>
  );
}
