import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useGetProfile } from '@/api';
import { useListMessages } from '@/api/chat';
import { getToken } from '@/lib/auth/utils';
import { useChatMessages } from '@/lib/hooks/use-chat-messages';
import { useUserStatusById } from '@/lib/websocket/status-provider';
import { useChatSocket } from '@/lib/websocket/use-chat-socket';

export function useChatRoomData() {
  const params = useLocalSearchParams<{ roomId: string; userId: string }>();
  const [replyToMessage, setReplyToMessage] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [inputText, setInputText] = useState('');

  // Get current user profile to get user ID
  const { data: currentUserProfile } = useGetProfile();
  const currentUserId = currentUserProfile?.data?.data?.id;

  // Get token for WebSocket authentication
  const token = getToken()?.access;

  // Fetch previous messages from API
  const { data: apiMessagesData, isLoading: isLoadingMessages } =
    useListMessages({
      variables: {
        roomId: Number(params.roomId),
      },
    });

  // Get the other user's profile data from chat header
  const otherUser = apiMessagesData?.data?.chat_header?.user;

  // Get real-time status from StatusProvider
  const realTimeStatus = useUserStatusById(parseInt(params.userId));

  // Connect to WebSocket
  const {
    isConnected,
    sendMessage: sendSocketMessage,
    sendImageMessage: sendSocketImageMessage,
    messages: socketMessages,
  } = useChatSocket({
    roomId: params.roomId,
    token: token || '',
    currentUserId: currentUserId || 0,
    enabled: !!token && !!currentUserId,
  });

  // Transform and merge messages
  const { giftedMessages } = useChatMessages({
    apiMessagesData,
    socketMessages,
  });

  return {
    params,
    replyToMessage,
    setReplyToMessage,
    selectedImage,
    setSelectedImage,
    inputText,
    setInputText,
    currentUserId,
    otherUser,
    realTimeStatus,
    isConnected,
    sendSocketMessage,
    sendSocketImageMessage,
    giftedMessages,
    isLoadingMessages,
    apiMessagesData,
  };
}
