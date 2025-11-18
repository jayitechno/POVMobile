import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text } from 'react-native';

import { Text as UIText } from '@/components/ui';

type HashtagTextProps = {
  text: string;
  onHashtagPress?: (hashtag: string) => void;
  style?: any;
  numberOfLines?: number;
};

export function HashtagText({
  text,
  onHashtagPress,
  style,
  numberOfLines,
}: HashtagTextProps) {
  const handleHashtagPress = (hashtag: string) => {
    if (onHashtagPress) {
      onHashtagPress(hashtag);
    } else {
      // Default behavior: navigate to hashtag posts
      router.push(
        `/(app)/hashtag-posts?hashtag=${encodeURIComponent(hashtag)}`
      );
    }
  };

  // Parse text and identify hashtags
  const parseText = (inputText: string) => {
    const hashtagRegex = /#[\w\u0590-\u05ff]+/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = hashtagRegex.exec(inputText)) !== null) {
      // Add text before hashtag
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: inputText.slice(lastIndex, match.index),
        });
      }

      // Add hashtag
      parts.push({
        type: 'hashtag',
        content: match[0],
        hashtag: match[0].substring(1), // Remove # symbol
      });

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < inputText.length) {
      parts.push({
        type: 'text',
        content: inputText.slice(lastIndex),
      });
    }

    return parts;
  };

  const textParts = parseText(text);

  return (
    <UIText style={style} numberOfLines={numberOfLines}>
      {textParts.map((part, index) => {
        if (part.type === 'hashtag') {
          return (
            <Pressable
              key={index}
              onPress={() => handleHashtagPress(part.hashtag!)}
            >
              <Text style={[style, { color: '#4A9EFF' }]}>{part.content}</Text>
            </Pressable>
          );
        }
        return (
          <Text key={index} style={style}>
            {part.content}
          </Text>
        );
      })}
    </UIText>
  );
}
