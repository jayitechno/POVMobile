import { useMemo } from 'react';
import type { IMessage } from 'react-native-gifted-chat';

import type { ChatMessagesResponse } from '@/api/chat/types';
import type { IncomingMessage } from '@/lib/websocket/types';

type UseChatMessagesParams = {
  apiMessagesData: ChatMessagesResponse | undefined;
  socketMessages: IncomingMessage[];
};

export function useChatMessages({
  apiMessagesData,
  socketMessages,
}: UseChatMessagesParams) {
  // Transform API messages to GiftedChat format
  const apiMessages = useMemo((): IMessage[] => {
    if (!apiMessagesData?.data?.chat_data?.results) {
      return [];
    }

    return apiMessagesData.data.chat_data.results.map((msg) => {
      let createdAt: Date;
      try {
        const parsedDate = new Date(msg.created_at);
        if (isNaN(parsedDate.getTime())) {
          createdAt = new Date();
        } else {
          createdAt = parsedDate;
        }
      } catch {
        createdAt = new Date();
      }

      const baseMessage = {
        _id: msg.id,
        text: msg.text,
        createdAt,
        user: {
          _id: msg.sender.id,
          name: msg.sender.name,
          avatar: msg.sender.profile_image,
        },
      };

      // Add image data for image messages
      if (
        msg.message_type === 'image' &&
        msg.attachments &&
        msg.attachments.length > 0
      ) {
        return {
          ...baseMessage,
          image: msg.attachments[0].file_url,
        };
      }

      return baseMessage;
    });
  }, [apiMessagesData]);

  // Transform socket messages to GiftedChat format
  const socketGiftedMessages = useMemo((): IMessage[] => {
    return socketMessages.map((socketMsg) => {
      const msg = socketMsg.message;

      let createdAt: Date;
      try {
        const parsedDate = new Date(msg.created_at);
        if (isNaN(parsedDate.getTime())) {
          createdAt = new Date();
        } else {
          createdAt = parsedDate;
        }
      } catch {
        createdAt = new Date();
      }

      const baseMessage = {
        _id: msg.id,
        text: msg.text,
        createdAt,
        user: {
          _id: msg.sender.id,
          name: msg.sender.name,
          avatar: msg.sender.profile_image,
        },
      };

      // Add image data for image messages
      if (
        msg.message_type === 'image' &&
        msg.attachments &&
        msg.attachments.length > 0
      ) {
        return {
          ...baseMessage,
          image: msg.attachments[0].file_url,
        };
      }

      return baseMessage;
    });
  }, [socketMessages]);

  // Merge API messages and WebSocket messages, removing duplicates
  const giftedMessages = useMemo((): IMessage[] => {
    const messageMap = new Map<number, IMessage>();

    // Optimize for older devices: limit total messages
    const maxMessages = 200; // Reasonable limit for older devices

    // Add API messages first (they are already sorted by server)
    apiMessages.forEach((msg) => {
      messageMap.set(msg._id as number, msg);
    });

    // Add socket messages, preserving their order from the socket handler
    socketGiftedMessages.forEach((msg) => {
      messageMap.set(msg._id as number, msg);
    });

    // Convert to array and sort with improved logic for rapid messages
    const allMessages = Array.from(messageMap.values()).sort((a, b) => {
      // Parse timestamps for performance on older devices
      const timeA = a.createdAt instanceof Date ? a.createdAt.getTime() : 0;
      const timeB = b.createdAt instanceof Date ? b.createdAt.getTime() : 0;

      // If timestamps are identical (rapid messages), use message ID as secondary sort
      if (timeA === timeB) {
        const idA =
          typeof a._id === 'number' ? a._id : parseInt(a._id as string) || 0;
        const idB =
          typeof b._id === 'number' ? b._id : parseInt(b._id as string) || 0;
        return idB - idA; // Higher ID first (newer messages)
      }

      return timeB - timeA; // Newer messages first
    });

    // Limit messages for older devices
    return allMessages.slice(0, maxMessages);
  }, [apiMessages, socketGiftedMessages]);

  return { giftedMessages };
}
