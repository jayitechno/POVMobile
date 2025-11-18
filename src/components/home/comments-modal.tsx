import { Ionicons } from '@expo/vector-icons';
import {
  BottomSheetFlatList,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import React, { useCallback, useMemo, useRef } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

import { usePostComments } from '@/api/posts';
import { useGetProfile } from '@/api/profile';
import { colors, Image, Modal, Text, View } from '@/components/ui';
import { dummyImage } from '@/lib/images';

import { CommentItem, EmptyComponent, LoadingComponent } from './comment-utils';
import { useAddCommentWithOptimisticUpdate } from './use-add-comment';

type EmojiRowProps = {
  onEmojiPress: (emoji: string) => void;
};

const EmojiRow = React.memo(function EmojiRow({ onEmojiPress }: EmojiRowProps) {
  const emojis = useMemo(() => ['😆', '😄', '😭', '🤣', '😂', '🥰', '😍'], []);

  return (
    <View className="flex-row items-center justify-between p-2">
      {emojis.map((emoji, index) => (
        <TouchableOpacity
          key={index}
          className="items-center justify-center"
          onPress={() => onEmojiPress(emoji)}
          activeOpacity={0.7}
        >
          <View className="size-10 items-center justify-center rounded-full">
            <Text className="text-xl">{emoji}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
});

type ReplyIndicatorProps = {
  username: string;
  onCancel: () => void;
};

const ReplyIndicator = React.memo(function ReplyIndicator({
  username,
  onCancel,
}: ReplyIndicatorProps) {
  return (
    <View className="flex-row items-center justify-between border-b border-white/20 p-2">
      <Text className="flex-1 font-metropolis-medium text-sm text-white/70">
        Replying to @{username}
      </Text>
      <TouchableOpacity onPress={onCancel}>
        <Ionicons name="close" size={20} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
});

type CommentInputProps = {
  onEmojiPress: (emoji: string) => void;
  onTextChange: (text: string) => void;
  onSendComment: () => void;
  placeholderText: string;
  isSendingComment: boolean;
  inputRef: React.RefObject<any>;
  profileImage?: string | null;
  replyTo: { commentId: number; username: string } | null;
  onCancelReply: () => void;
};

const CommentInput = React.memo(function CommentInput({
  onEmojiPress,
  onTextChange,
  onSendComment,
  placeholderText,
  isSendingComment,
  inputRef,
  profileImage,
  replyTo,
  onCancelReply,
}: CommentInputProps) {
  return (
    <View style={styles.inputContainer} className="pb-4">
      {replyTo && (
        <ReplyIndicator username={replyTo.username} onCancel={onCancelReply} />
      )}

      <EmojiRow onEmojiPress={onEmojiPress} />
      <View className="flex-row items-center gap-1 px-2">
        <Image
          source={profileImage ? { uri: profileImage } : dummyImage}
          className="mr-3 size-10 rounded-full"
          contentFit="cover"
        />
        <BottomSheetTextInput
          ref={inputRef}
          placeholder={placeholderText}
          placeholderTextColor={colors.gray_4}
          className="h-12 flex-1 font-metropolis-medium text-base leading-5 text-white"
          onChangeText={onTextChange}
          multiline={false}
          textAlignVertical="center"
          autoCapitalize="sentences"
          autoCorrect={false}
          returnKeyType="send"
          enablesReturnKeyAutomatically={true}
          onSubmitEditing={onSendComment}
          style={styles.textInput}
        />
        <TouchableOpacity
          onPress={onSendComment}
          disabled={isSendingComment}
          style={{ opacity: isSendingComment ? 0.5 : 1 }}
        >
          <Ionicons
            name={isSendingComment ? 'hourglass' : 'send'}
            size={18}
            color={colors.white}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
});

type Props = {
  postId: number;
  modalRef: React.RefObject<any>;
  commentsCount: number;
};

export const CommentsModal = React.memo(function CommentsModal({
  postId,
  modalRef,
  commentsCount,
}: Props) {
  const { data: commentsData, isLoading } = usePostComments({
    variables: { postId },
    enabled: !!postId,
  });

  const { data: profileData } = useGetProfile();

  const [replyTo, setReplyTo] = React.useState<{
    commentId: number;
    username: string;
  } | null>(null);

  const addCommentMutation = useAddCommentWithOptimisticUpdate(postId);

  const inputRef = useRef<any>(null);
  const inputValueRef = useRef('');

  const handleEmojiPress = useCallback((emoji: string) => {
    if (inputRef.current) {
      const currentValue = inputValueRef.current;
      const newValue = currentValue + emoji;
      inputValueRef.current = newValue;
      inputRef.current.setNativeProps({ text: newValue });
      inputRef.current.focus();
    }
  }, []);

  const handleTextChange = useCallback((text: string) => {
    inputValueRef.current = text;
  }, []);

  const handleReply = useCallback((commentId: number, username: string) => {
    setReplyTo({ commentId, username });
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleCancelReply = useCallback(() => {
    setReplyTo(null);
  }, []);

  const handleSendComment = useCallback(() => {
    const commentText = inputValueRef.current.trim();
    if (commentText && !addCommentMutation.isPending) {
      addCommentMutation.mutate({
        postId,
        content: commentText,
        ...(replyTo && { parent_id: replyTo.commentId }),
      });

      // Clear input and reset state immediately for better UX
      inputValueRef.current = '';
      if (inputRef.current) {
        inputRef.current.setNativeProps({ text: '' });
        inputRef.current.blur();
      }
      setReplyTo(null);
    }
  }, [postId, addCommentMutation, replyTo]);

  const isSendingComment = addCommentMutation.isPending;
  const placeholderText = replyTo
    ? `Reply to @${replyTo.username}...`
    : 'Add comment...';

  return (
    <Modal
      ref={modalRef}
      snapPoints={['75%']}
      backgroundStyle={styles.modalBackground}
      handleIndicatorStyle={styles.handleIndicator}
      title={`${commentsCount} Comments`}
      enablePanDownToClose={false}
      enableOverDrag={false}
    >
      <View className="flex-1">
        {isLoading ? (
          <LoadingComponent />
        ) : (
          <>
            <View className="my-3 h-px w-full bg-white/20" />
            <BottomSheetFlatList
              data={commentsData?.data?.results || []}
              renderItem={({ item }) => (
                <CommentItem item={item} onReply={handleReply} />
              )}
              keyExtractor={(item) => item.id.toString()}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: 100,
                paddingHorizontal: 10,
              }}
              ListEmptyComponent={EmptyComponent}
              keyboardShouldPersistTaps="handled"
            />
          </>
        )}

        <CommentInput
          onEmojiPress={handleEmojiPress}
          onTextChange={handleTextChange}
          onSendComment={handleSendComment}
          placeholderText={placeholderText}
          isSendingComment={isSendingComment}
          inputRef={inputRef}
          profileImage={profileData?.data?.data?.profile_image}
          replyTo={replyTo}
          onCancelReply={handleCancelReply}
        />
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalBackground: {
    backgroundColor: colors.tabBarColor,
  },
  handleIndicator: {
    backgroundColor: 'transparent',
  },
  inputContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.tabBarColor,
    paddingHorizontal: 10,
    shadowColor: colors.white,
    shadowOffset: {
      width: 0,
      height: -8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
  },
  textInput: {
    color: colors.white,
    fontSize: 14,
    paddingVertical: 8,
    borderWidth: 0,
  },
});
