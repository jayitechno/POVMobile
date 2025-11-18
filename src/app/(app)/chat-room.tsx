import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text as RNText,
  TouchableOpacity,
} from 'react-native';
import { Image as ImageCompressor } from 'react-native-compressor';
import {
  Bubble,
  type BubbleProps,
  Composer,
  type ComposerProps,
  GiftedChat,
  type IMessage,
  type SendProps,
  Time,
  type TimeProps,
} from 'react-native-gifted-chat';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUploadAttachment } from '@/api/chat';
import { ChatHeader } from '@/components/chat/chat-header';
import { colors, Pressable, Text, View } from '@/components/ui';
import { useChatRoomData } from '@/lib/hooks/use-chat-room-data';
import useMediaPicker from '@/lib/hooks/use-media-picker';
import { sendMessage } from '@/lib/images';

type ExtendedMessage = IMessage & {
  replyTo?: IMessage;
};

// Helper function to normalize file path for cross-platform compatibility
const getFileUri = (path: string) => {
  return path.startsWith('file://') ? path : `file://${path}`;
};

// Helper function to compress images before upload
const compressImage = async (imageUri: string): Promise<string> => {
  try {
    // Normalize the path for cross-platform compatibility
    const normalizedPath = getFileUri(imageUri);

    const compressedImageUri = await ImageCompressor.compress(normalizedPath, {
      quality: 0.8,
      maxWidth: 1080,
    });
    return compressedImageUri;
  } catch (error) {
    console.error('Image compression failed:', error);
    // Return original URI if compression fails
    return imageUri;
  }
};

function ImagePreview({
  selectedImage,
  onRemove,
}: {
  selectedImage: any;
  onRemove: () => void;
}) {
  return (
    <View className="mb-2 items-start pl-4">
      <View className="relative">
        <Image
          source={{ uri: selectedImage.uri }}
          style={{ width: 140, height: 140, borderRadius: 12 }}
          resizeMode="cover"
        />
        <TouchableOpacity
          onPress={onRemove}
          className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1"
        >
          <Ionicons name="close" size={18} color={colors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function MessageBubble({
  props,
  isCurrentUser,
  replyTo,
  isImageMessage,
  currentMessage,
}: {
  props: BubbleProps<IMessage>;
  isCurrentUser: boolean;
  replyTo: IMessage | undefined;
  isImageMessage: boolean;
  currentMessage: IMessage;
}) {
  return (
    <View>
      {replyTo && (
        <View
          style={[
            styles.replyToContainer,
            {
              marginLeft: isCurrentUser ? 0 : 50,
              backgroundColor: isCurrentUser
                ? colors.purple
                : colors.chatBubbleLeft,
            },
          ]}
        >
          <RNText style={styles.replyToName}>{replyTo.user.name}</RNText>
          <RNText style={styles.replyToMessage} numberOfLines={1}>
            {replyTo.text}
          </RNText>
        </View>
      )}
      {isImageMessage ? (
        <View
          style={[
            styles.imageBubbleContainer,
            {
              alignSelf: isCurrentUser ? 'flex-end' : 'flex-start',
            },
          ]}
        >
          <Image
            source={{ uri: currentMessage.image }}
            style={styles.imageBubble}
            resizeMode="cover"
          />
        </View>
      ) : (
        <Bubble
          {...props}
          wrapperStyle={styles.bubbleWrapper}
          textStyle={styles.bubbleText}
        />
      )}
    </View>
  );
}

export default function ChatRoom() {
  const {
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
  } = useChatRoomData();

  // State for options menu
  const [showOptions, setShowOptions] = useState(false);
  const inset = useSafeAreaInsets();

  // Media picker and upload hooks
  const { pickImageWithCamera, pickImageWithLibrary, media, resetMedia } =
    useMediaPicker({});
  const uploadAttachmentMutation = useUploadAttachment();

  // Store selected image when media is picked
  useEffect(() => {
    if (media && !Array.isArray(media)) {
      setSelectedImage(media);
      resetMedia(); // Reset the media picker state
    }
  }, [media, resetMedia, setSelectedImage]);

  const onSend = useCallback(
    async (newMessages: IMessage[] = []) => {
      console.log('INSIDE ON SEND', {
        selectedImage: !!selectedImage,
        messagesCount: newMessages.length,
      });
      if (!isConnected) {
        console.warn('Cannot send message: WebSocket not connected');
        return;
      }

      // If there's a selected image, upload it first
      if (selectedImage) {
        console.log('SENDING IMAGE');
        try {
          // Compress the image before upload
          console.log('Compressing image...');
          const compressedImageUri = await compressImage(selectedImage.uri);
          console.log('Image compressed successfully');

          const response = await uploadAttachmentMutation.mutateAsync({
            room_id: Number(params.roomId),
            files: {
              uri: compressedImageUri,
              type: 'image/jpeg',
              name: selectedImage.fileName || 'image.jpg',
            } as any,
          });

          console.log('Upload successful:', response);
          const attachmentId = response.data[0]?.id;
          console.log('Attachment ID:', attachmentId);

          // Send image message via WebSocket
          if (attachmentId && isConnected) {
            const replyToId = replyToMessage?._id as number | undefined;
            sendSocketImageMessage([attachmentId], replyToId);
            setReplyToMessage(null); // Clear reply after sending
          }

          // Clear selected image
          setSelectedImage(null);
        } catch (error) {
          console.error('Upload failed:', error);
          Alert.alert(
            'Upload Failed',
            'Failed to upload image. Please try again.'
          );
          return;
        }
      } else {
        console.log('SENDING TEXT');
        // Send text messages with sequencing to prevent ordering issues
        const sendMessagesSequentially = async () => {
          for (let i = 0; i < newMessages.length; i++) {
            const msg = newMessages[i];
            const replyToId = replyToMessage?._id as number | undefined;

            // Send message
            sendSocketMessage(msg.text, replyToId);

            // Add small delay between messages to ensure proper ordering
            if (i < newMessages.length - 1) {
              await new Promise((resolve) => setTimeout(resolve, 50)); // 50ms delay
            }
          }
        };

        sendMessagesSequentially();
        setReplyToMessage(null);
      }
    },
    [
      isConnected,
      selectedImage,
      uploadAttachmentMutation,
      params.roomId,
      sendSocketImageMessage,
      replyToMessage,
      sendSocketMessage,
      setReplyToMessage,
      setSelectedImage,
    ]
  );

  const handleLongPress = useCallback(
    (context: any, message: IMessage) => {
      setReplyToMessage(message);
    },
    [setReplyToMessage]
  );

  // Menu handlers
  const handleMenuPress = useCallback(() => {
    setShowOptions(!showOptions);
  }, [showOptions]);

  const handleDeleteChat = useCallback(() => {
    // TODO: Implement delete chat functionality
    console.log('Delete chat');
    setShowOptions(false);
  }, []);

  const handleReportUser = useCallback(() => {
    // TODO: Implement report user functionality
    console.log('Report user');
    setShowOptions(false);
  }, []);

  const handleBlockUser = useCallback(() => {
    // TODO: Implement block user functionality
    console.log('Block user');
    setShowOptions(false);
  }, []);

  const renderSend = (_props: SendProps<IMessage>) => {
    // Return null since we're handling send button inside the composer
    return null;
  };

  const renderComposer = (props: ComposerProps) => {
    const handleSendPress = () => {
      if (selectedImage) {
        onSend([]);
      } else {
        const textToSend = inputText || props.text;
        if (textToSend) {
          onSend([
            { text: textToSend, user: { _id: currentUserId || 0 } },
          ] as any);
          setInputText('');
        }
      }
    };
    return (
      <View style={styles.composerContainer}>
        <Composer
          {...props}
          textInputStyle={styles.composerInput}
          text={inputText}
          onTextChanged={setInputText}
        />
        <TouchableOpacity
          onPress={handleSendPress}
          style={styles.sendButtonInside}
        >
          <Image source={sendMessage} className="size-6" />
        </TouchableOpacity>
      </View>
    );
  };

  const handleCameraPress = () => {
    Alert.alert(
      'Select Camera',
      'Choose an option',
      [
        {
          text: 'Camera',
          onPress: () => pickImageWithCamera(),
        },
        {
          text: 'Gallery',
          onPress: () => pickImageWithLibrary(),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  const renderActions = () => {
    return (
      <Pressable
        onPress={handleCameraPress}
        className="size-12 items-center justify-center rounded-full bg-purple"
        accessibilityRole="button"
        accessibilityLabel="Camera"
      >
        <Ionicons name="camera" size={20} color={colors.white} />
      </Pressable>
    );
  };

  const renderBubble = (props: BubbleProps<IMessage>) => {
    const { currentMessage } = props;
    const isCurrentUser = currentMessage?.user._id === currentUserId;
    const extendedMessage = currentMessage as ExtendedMessage;
    const replyTo = extendedMessage?.replyTo;
    const isImageMessage = currentMessage?.image;

    return (
      <MessageBubble
        props={props}
        isCurrentUser={isCurrentUser}
        replyTo={replyTo}
        isImageMessage={!!isImageMessage}
        currentMessage={currentMessage}
      />
    );
  };

  const renderTime = (props: TimeProps<IMessage>) => {
    return <Time {...props} timeTextStyle={styles.timeText} />;
  };

  // Determine the status to display
  const getStatusText = () => {
    if (realTimeStatus === 'online') return 'Online';
    if (realTimeStatus === 'offline') return 'Offline';
    return (
      apiMessagesData?.data?.chat_header?.status ||
      (isConnected ? 'Online' : 'Connecting...')
    );
  };

  // Custom Input Toolbar to align camera icon and input perfectly
  const renderInputToolbar = (inputToolbarProps: any) => (
    <View style={{ backgroundColor: colors.background }}>
      {/* Image Preview above input */}
      {selectedImage && (
        <ImagePreview
          selectedImage={selectedImage}
          onRemove={() => setSelectedImage(null)}
        />
      )}
      {/* Input row with camera icon and composer */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 6,
          paddingHorizontal: 12,
        }}
      >
        {renderActions()}
        <View style={[styles.composerContainer, { marginLeft: 8 }]}>
          <Composer
            {...inputToolbarProps}
            textInputStyle={styles.composerInput}
            text={inputText}
            onTextChanged={setInputText}
          />
          <TouchableOpacity
            onPress={() => {
              if (selectedImage) {
                onSend([]);
              } else {
                const textToSend = inputText || inputToolbarProps.text;
                if (textToSend) {
                  onSend([
                    { text: textToSend, user: { _id: currentUserId || 0 } },
                  ] as any);
                  setInputText('');
                }
              }
            }}
            style={styles.sendButtonInside}
          >
            <Image source={sendMessage} className="size-6" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      className="flex-1"
      style={{
        paddingBottom: Platform.OS === 'android' ? inset.bottom : 0,
      }}
    >
      <View style={[styles.container, { marginTop: StatusBar.currentHeight }]}>
        {/* Backdrop for closing menu */}
        {showOptions && (
          <TouchableOpacity
            className="absolute inset-0 z-40"
            onPress={() => setShowOptions(false)}
            activeOpacity={1}
          />
        )}

        <ChatHeader
          userName={otherUser?.name || 'User'}
          userAvatar={otherUser?.profile_image || ''}
          lastSeen={getStatusText()}
          onMorePress={handleMenuPress}
        />

        {/* Options Menu Popup */}
        {showOptions && (
          <View className="absolute right-4 top-16 z-50 w-40 rounded-xl bg-background p-2 shadow-lg">
            {/* Delete Chat Option */}
            <TouchableOpacity
              className="flex-row items-center rounded-lg bg-white/10 p-3"
              onPress={handleDeleteChat}
            >
              <Ionicons name="trash-outline" size={20} color={colors.white} />
              <Text className="ml-2 font-metropolis-medium text-sm text-white">
                Delete
              </Text>
            </TouchableOpacity>
            {/* Report User Option */}
            <TouchableOpacity
              className="mt-2 flex-row items-center rounded-lg bg-white/10 p-3"
              onPress={handleReportUser}
            >
              <Ionicons name="flag-outline" size={20} color={colors.white} />
              <Text className="ml-2 font-metropolis-medium text-sm text-white">
                Report
              </Text>
            </TouchableOpacity>
            {/* Block User Option */}
            <TouchableOpacity
              className="mt-2 flex-row items-center rounded-lg bg-white/10 p-3"
              onPress={handleBlockUser}
            >
              <Ionicons name="ban-outline" size={20} color={colors.white} />
              <Text className="ml-2 font-metropolis-medium text-sm text-white">
                Block
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Loading Messages Indicator */}
        {isLoadingMessages && (
          <View className="flex-row items-center justify-center bg-blue-500/20 px-4 py-2">
            <ActivityIndicator size="small" color={colors.purple} />
            <Text className="ml-2 font-metropolis-medium text-sm text-blue-500">
              Loading messages...
            </Text>
          </View>
        )}

        <GiftedChat
          messages={giftedMessages}
          onSend={(newMessages) => onSend(newMessages)}
          user={{ _id: currentUserId || 0 }}
          renderBubble={renderBubble}
          renderTime={renderTime}
          renderInputToolbar={renderInputToolbar}
          renderSend={renderSend}
          renderComposer={renderComposer}
          onLongPress={handleLongPress}
          placeholder={isConnected ? 'Type Here...' : 'Connecting...'}
          timeFormat="h:mm A"
          dateFormat="MMM DD, YYYY"
          messagesContainerStyle={styles.messagesContainer}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  replyUserName: {
    fontFamily: 'Metropolis-Medium',
    fontSize: 12,
    color: colors.gray_4,
  },
  replyText: {
    fontFamily: 'Metropolis-Regular',
    fontSize: 14,
    color: colors.gray_4,
  },
  inputToolbarContainer: {
    backgroundColor: colors.background,
    borderTopWidth: 0,
    paddingHorizontal: 12,
    paddingVertical: 6, // reduce for less vertical space
    minHeight: 54,
  },
  inputToolbarPrimary: {
    alignItems: 'center',
  },
  sendContainer: {
    justifyContent: 'center',
  },
  composerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBackground,
    borderRadius: 12,
    flex: 1,
    minHeight: 40,
    paddingVertical: 4,
    paddingHorizontal: 4,
    paddingRight: 8, // keep for send btn separation
  },
  composerInput: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    color: colors.white,
    fontFamily: 'Metropolis-Medium',
    fontSize: 14,
    flex: 1,
    minHeight: 36,
    paddingVertical: 0,
  },
  sendButtonInside: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    height: 40,
  },
  replyToContainer: {
    marginBottom: 4,
    padding: 8,
    borderRadius: 8,
    opacity: 0.7,
  },
  replyToName: {
    fontFamily: 'Metropolis-Medium',
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
  },
  replyToMessage: {
    fontFamily: 'Metropolis-Regular',
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  bubbleWrapper: {
    left: {
      backgroundColor: colors.purple,
    },
    right: {
      backgroundColor: colors.chatBubbleLeft,
    },
  } as any,
  bubbleText: {
    left: {
      color: colors.white,
      fontFamily: 'Metropolis-Regular',
      fontSize: 14,
    },
    right: {
      color: colors.white,
      fontFamily: 'Metropolis-Regular',
      fontSize: 14,
    },
  } as any,
  timeText: {
    left: {
      color: colors.gray_4,
      fontFamily: 'Metropolis-Regular',
      fontSize: 12,
    },
    right: {
      color: colors.gray_4,
      fontFamily: 'Metropolis-Regular',
      fontSize: 12,
    },
  } as any,
  messagesContainer: {
    backgroundColor: colors.background,
  },
  imageBubbleContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    maxWidth: 250,
    marginVertical: 4,
  },
  imageBubble: {
    width: 250,
    height: 200,
    borderRadius: 12,
  },
});
