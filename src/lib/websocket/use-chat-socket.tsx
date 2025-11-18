import { useCallback, useEffect, useRef, useState } from 'react';

import { chatSocket } from './chat-socket';
import type { IncomingMessage, OutgoingMessage, SocketState } from './types';

type UseChatSocketOptions = {
  roomId: string;
  token: string;
  currentUserId: number;
  enabled?: boolean;
};

type UseChatSocketReturn = {
  state: SocketState;
  isConnected: boolean;
  sendMessage: (message: string, replyTo?: number) => void;
  sendImageMessage: (attachmentIds: number[], replyTo?: number) => void;
  messages: IncomingMessage[];
  error: string | null;
};

export function useChatSocket({
  roomId,
  token,
  currentUserId,
  enabled = true,
}: UseChatSocketOptions): UseChatSocketReturn {
  const [state, setState] = useState<SocketState>('disconnected');
  const [messages, setMessages] = useState<IncomingMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Message sequencing for rapid messages
  const [messageSequence, setMessageSequence] = useState<number>(0);
  const messageQueueRef = useRef<IncomingMessage[]>([]);
  const processingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced message processing to handle rapid messages
  const processMessageQueue = useCallback(() => {
    if (messageQueueRef.current.length === 0) return;

    const messagesToProcess = [...messageQueueRef.current];
    messageQueueRef.current = [];

    setMessages((prev) => {
      const messageMap = new Map<number, IncomingMessage>();

      // Add existing messages
      prev.forEach((msg) => {
        messageMap.set(msg.message.id, msg);
      });

      // Add new messages with proper sequencing
      messagesToProcess.forEach((message, index) => {
        const currentSequence = messageSequence + index + 1;
        const enhancedMessage = {
          ...message,
          _clientTimestamp: Date.now(),
          _sequenceNumber: currentSequence,
        };
        messageMap.set(message.message.id, enhancedMessage);
      });

      // Convert to array and sort
      const allMessages = Array.from(messageMap.values()).sort((a, b) => {
        const timeA = new Date(a.message.created_at).getTime();
        const timeB = new Date(b.message.created_at).getTime();

        if (timeA === timeB) {
          const seqA = (a as any)._sequenceNumber || 0;
          const seqB = (b as any)._sequenceNumber || 0;
          return seqB - seqA;
        }

        return timeB - timeA;
      });

      // Update sequence counter
      setMessageSequence((prev) => prev + messagesToProcess.length);

      // Limit messages
      const maxMessages = 100;
      return allMessages.slice(0, maxMessages);
    });
  }, [messageSequence]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    console.log('🔌 Setting up WebSocket listeners for room:', roomId);

    // Sync with current socket state
    setState(chatSocket.getState());

    // Set up state change listener
    const unsubscribeState = chatSocket.onStateChange((newState) => {
      console.log('📡 State changed to:', newState);
      setState(newState);
    });

    // Set up message listener with debounced processing
    const unsubscribeMessage = chatSocket.onMessage((message) => {
      // Check if message already exists to prevent duplicates
      const messageId = message.message.id;
      const alreadyExists =
        messageQueueRef.current.some((msg) => msg.message.id === messageId) ||
        messages.some((msg) => msg.message.id === messageId);

      if (alreadyExists) {
        console.log('⚠️ Duplicate message detected, skipping:', messageId);
        return;
      }

      console.log('✅ Queueing new message:', messageId);

      // Add message to queue
      messageQueueRef.current.push(message);

      // Clear existing timeout
      if (processingTimeoutRef.current) {
        clearTimeout(processingTimeoutRef.current);
      }

      // Set new timeout for debounced processing
      processingTimeoutRef.current = setTimeout(() => {
        processMessageQueue();
      }, 50) as unknown as NodeJS.Timeout; // 50ms debounce for rapid messages
    });

    // Set up error listener
    const unsubscribeError = chatSocket.onError((errorMessage) => {
      setError(errorMessage);
    });

    // Connect to socket
    chatSocket.connect(roomId, token);

    // Cleanup on unmount
    return () => {
      console.log('🔌 Cleaning up WebSocket listeners');
      unsubscribeState();
      unsubscribeMessage();
      unsubscribeError();

      // Clear any pending timeouts
      if (processingTimeoutRef.current) {
        clearTimeout(processingTimeoutRef.current);
      }

      chatSocket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, token, enabled]);

  const sendMessage = (message: string, replyTo?: number): void => {
    const outgoingMessage: OutgoingMessage = {
      event_type: 'send_message',
      sender_id: currentUserId,
      message_type: 'text',
      message,
      ...(replyTo && { reply_to: replyTo }),
    };

    chatSocket.sendMessage(outgoingMessage);
  };

  const sendImageMessage = (
    attachmentIds: number[],
    replyTo?: number
  ): void => {
    const outgoingMessage: OutgoingMessage = {
      event_type: 'send_message',
      sender_id: currentUserId,
      message_type: 'image',
      message: '',
      attachment_ids: attachmentIds,
      ...(replyTo && { reply_to: replyTo }),
    };

    chatSocket.sendMessage(outgoingMessage);
  };

  return {
    state,
    isConnected: state === 'connected',
    sendMessage,
    sendImageMessage,
    messages,
    error,
  };
}
