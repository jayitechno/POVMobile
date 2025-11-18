import { MaterialIcons } from '@expo/vector-icons';
import {
  type BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { queryClient } from '@/api';
import { useGetProfile } from '@/api/profile';
import type { Highlight } from '@/api/profile/types';
import { useAddHighlight } from '@/api/story';
import {
  colors,
  Image,
  Pressable,
  showErrorMessage,
  showSuccessMessage,
  Text,
} from '@/components/ui';
import { Modal } from '@/components/ui/modal';

type HighlightItem = {
  id: string | number;
  name: string;
  image?: string;
};

type HighlightModalProps = {
  onDismiss?: () => void;
  storyId?: number;
};

// Keyboard event handlers
const useKeyboardEvents = (config: {
  ref: React.ForwardedRef<BottomSheetModal>;
  isCreatingNew: boolean;
}) => {
  const { ref, isCreatingNew } = config;

  useEffect(() => {
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        if (typeof ref === 'object' && ref?.current && isCreatingNew) {
          setTimeout(() => {
            ref.current?.snapToIndex(0);
          }, 100);
        }
      }
    );

    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        // Additional logic when keyboard opens if needed
      }
    );

    return () => {
      keyboardDidHideListener?.remove();
      keyboardDidShowListener?.remove();
    };
  }, [ref, isCreatingNew]);
};

// Highlight press handler logic
const useHighlightPress = (config: {
  ref: React.ForwardedRef<BottomSheetModal>;
  storyId: number | undefined;
  addHighlightMutation: any;
  setIsCreatingNew: (value: boolean) => void;
}) => {
  const { ref, storyId, addHighlightMutation, setIsCreatingNew } = config;

  return useCallback(
    (highlight: HighlightItem) => {
      if (highlight.id === 'new') {
        setIsCreatingNew(true);
        return;
      }

      // Add to existing highlight
      if (storyId) {
        const requestData = {
          name: highlight.name,
          story_id: [storyId],
          ...(typeof highlight.id === 'number' && {
            highlight_id: highlight.id,
          }),
        };
        addHighlightMutation.mutate(requestData, {
          onSuccess: (data: any) => {
            showSuccessMessage(data.message);
            queryClient.invalidateQueries({
              queryKey: ['profile', 'my-profile'],
            });
            if (typeof ref === 'object' && ref?.current) {
              ref.current.dismiss();
            }
          },
          onError: (error: any) => {
            showErrorMessage(error?.response?.data?.message);
            console.log('Add highlight error:', error?.response?.data);
          },
        });
      } else {
        console.log('Add to highlight:', highlight.name);
        if (typeof ref === 'object' && ref?.current) {
          ref.current.dismiss();
        }
      }
    },
    [ref, storyId, addHighlightMutation, setIsCreatingNew]
  );
};

// Cancel handler logic
const useCancelHandler = (config: {
  ref: React.ForwardedRef<BottomSheetModal>;
  isCreatingNew: boolean;
  setIsCreatingNew: (value: boolean) => void;
  inputRef: React.RefObject<any>;
  inputValueRef: React.MutableRefObject<string>;
}) => {
  const { ref, isCreatingNew, setIsCreatingNew, inputRef, inputValueRef } =
    config;

  return useCallback(() => {
    Keyboard.dismiss();

    if (isCreatingNew) {
      inputValueRef.current = '';
      if (inputRef.current) {
        inputRef.current.setNativeProps({ text: '' });
      }
      setIsCreatingNew(false);

      if (typeof ref === 'object' && ref?.current) {
        setTimeout(() => {
          ref.current?.snapToIndex(0);
        }, 100);
      }
    } else {
      if (typeof ref === 'object' && ref?.current) {
        ref.current.dismiss();
      }
    }
  }, [isCreatingNew, ref, setIsCreatingNew, inputRef, inputValueRef]);
};

// Add highlight handler logic
const useAddHighlightHandler = (config: {
  ref: React.ForwardedRef<BottomSheetModal>;
  storyId: number | undefined;
  addHighlightMutation: any;
  setIsCreatingNew: (value: boolean) => void;
  inputRef: React.RefObject<any>;
  inputValueRef: React.MutableRefObject<string>;
}) => {
  const {
    ref,
    storyId,
    addHighlightMutation,
    setIsCreatingNew,
    inputRef,
    inputValueRef,
  } = config;

  return useCallback(() => {
    const titleText = inputValueRef.current.trim() || 'Highlight';

    if (titleText && storyId) {
      Keyboard.dismiss();

      addHighlightMutation.mutate(
        {
          name: titleText,
          story_id: [storyId],
        },
        {
          onSuccess: (data: any) => {
            showSuccessMessage(data.message);
            queryClient.invalidateQueries({
              queryKey: ['profile', 'my-profile'],
            });
            inputValueRef.current = '';
            if (inputRef.current) {
              inputRef.current.setNativeProps({ text: '' });
            }
            setIsCreatingNew(false);

            if (typeof ref === 'object' && ref?.current) {
              ref.current.dismiss();
            }
          },
          onError: (error: any) => {
            console.log('Create highlight error:', error);
          },
        }
      );
    } else if (titleText) {
      console.log('Creating new highlight:', titleText);
      inputValueRef.current = '';
      if (inputRef.current) {
        inputRef.current.setNativeProps({ text: '' });
      }
      setIsCreatingNew(false);

      if (typeof ref === 'object' && ref?.current) {
        ref.current.dismiss();
      }
    }
  }, [
    ref,
    storyId,
    addHighlightMutation,
    setIsCreatingNew,
    inputRef,
    inputValueRef,
  ]);
};

// Highlight item renderer
const HighlightItemRenderer: React.FC<{
  highlight: HighlightItem;
  onPress: (highlight: HighlightItem) => void;
}> = ({ highlight, onPress }) => (
  <Pressable
    key={highlight.id}
    className="w-20 items-center"
    onPress={() => onPress(highlight)}
  >
    <View className="size-20 items-center justify-center overflow-hidden rounded-full border-2 border-neutral-600 p-[2px]">
      {highlight.id === 'new' ? (
        <View className="size-full items-center justify-center rounded-full bg-purple/20">
          <MaterialIcons name="add" size={32} color={colors.purple} />
        </View>
      ) : (
        <Image
          source={{ uri: highlight.image }}
          className="size-full rounded-full"
          contentFit="cover"
        />
      )}
    </View>
    <Text
      className="mt-2 w-full text-center font-metropolis-medium text-sm text-white"
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      {highlight.name}
    </Text>
  </Pressable>
);

// New highlight form component
const NewHighlightForm: React.FC<{
  handlers: {
    inputRef: React.RefObject<any>;
    onTextChange: (text: string) => void;
    onCancel: () => void;
    onAdd: () => void;
  };
}> = ({ handlers }) => {
  const { inputRef, onTextChange, onCancel, onAdd } = handlers;

  return (
    <View className="flex-1 py-2">
      <Text className="text-center font-metropolis-medium text-lg text-white">
        New Highlight
      </Text>
      <View className="my-2 h-px w-full bg-white/20" />

      <View className="my-4 items-center">
        <View className="size-20 items-center justify-center overflow-hidden rounded-full border-2 border-neutral-600 p-[2px]">
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop',
            }}
            className="size-full rounded-full"
            contentFit="cover"
          />
        </View>
      </View>

      <View className="self-center">
        <BottomSheetTextInput
          ref={inputRef}
          placeholder="title"
          placeholderTextColor={colors.gray_4}
          onChangeText={onTextChange}
          multiline={false}
          textAlignVertical="center"
          textAlign="center"
          autoCorrect={false}
          returnKeyType="done"
          enablesReturnKeyAutomatically={true}
          onSubmitEditing={onAdd}
          style={styles.textInput}
          maxLength={16}
        />
      </View>

      <View className="my-2 h-px w-full bg-white/20" />

      <View className="items-center pb-2">
        <View className="flex-row items-center gap-4 px-6">
          <Pressable className="flex-1 rounded-md px-8 py-3" onPress={onCancel}>
            <Text className="text-center font-metropolis-medium text-base text-white">
              Cancel
            </Text>
          </Pressable>

          <View className="h-8 w-px bg-white/20" />

          <Pressable className="flex-1 rounded-md px-8 py-3" onPress={onAdd}>
            <Text className="text-center font-metropolis-medium text-base text-purple">
              Add
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

// Main highlights list component
const HighlightsList: React.FC<{
  data: HighlightItem[];
  handlers: {
    onHighlightPress: (highlight: HighlightItem) => void;
    onCancel: () => void;
  };
}> = ({ data, handlers }) => {
  const { onHighlightPress, onCancel } = handlers;

  return (
    <View className="flex-1 py-2">
      <Text className="text-center font-metropolis-medium text-lg text-white">
        Add to highlights
      </Text>
      <View className="my-2 h-px w-full bg-white/20" />
      <BottomSheetScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="flex-row"
        contentContainerStyle={styles.scrollViewContent}
        keyboardShouldPersistTaps="handled"
      >
        {data.map((highlight) => (
          <HighlightItemRenderer
            key={highlight.id}
            highlight={highlight}
            onPress={onHighlightPress}
          />
        ))}
      </BottomSheetScrollView>
      <View className="my-2 h-px w-full bg-white/20" />
      <View className="items-center pb-2">
        <Pressable className="rounded-md px-8 py-3" onPress={onCancel}>
          <Text className="font-metropolis-medium text-base text-white">
            Cancel
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export const HighlightModal = forwardRef<BottomSheetModal, HighlightModalProps>(
  ({ onDismiss, storyId }, ref) => {
    const [isCreatingNew, setIsCreatingNew] = useState(false);
    const inputRef = useRef<any>(null);
    const inputValueRef = useRef('');

    const addHighlightMutation = useAddHighlight();
    const { data: profileData } = useGetProfile();

    // Transform profile highlights to match HighlightItem type
    const highlights: HighlightItem[] = [
      { id: 'new', name: 'Add New', image: undefined },
      ...(profileData?.data?.data?.highlights?.map((highlight: Highlight) => {
        return {
          id: highlight.id,
          name: highlight.name,
          image: highlight.thumbnail,
        };
      }) || []),
    ];

    // Custom hooks for event handling
    useKeyboardEvents({
      ref,
      isCreatingNew,
    });

    const handleHighlightPress = useHighlightPress({
      ref,
      storyId,
      addHighlightMutation,
      setIsCreatingNew,
    });

    const handleCancel = useCancelHandler({
      ref,
      isCreatingNew,
      setIsCreatingNew,
      inputRef,
      inputValueRef,
    });

    const handleAddHighlight = useAddHighlightHandler({
      ref,
      storyId,
      addHighlightMutation,
      setIsCreatingNew,
      inputRef,
      inputValueRef,
    });

    const handleTextChange = useCallback((text: string) => {
      inputValueRef.current = text;
    }, []);

    return (
      <Modal
        ref={ref}
        snapPoints={isCreatingNew ? ['35%'] : ['35%']}
        title="Add to highlights"
        onDismiss={onDismiss}
        backgroundStyle={styles.modalBackground}
        handleIndicatorStyle={styles.handleIndicator}
        enablePanDownToClose={false}
        enableOverDrag={false}
        showHeader={false}
      >
        {isCreatingNew ? (
          <NewHighlightForm
            handlers={{
              inputRef,
              onTextChange: handleTextChange,
              onCancel: handleCancel,
              onAdd: handleAddHighlight,
            }}
          />
        ) : (
          <HighlightsList
            data={highlights}
            handlers={{
              onHighlightPress: handleHighlightPress,
              onCancel: handleCancel,
            }}
          />
        )}
      </Modal>
    );
  }
);

HighlightModal.displayName = 'HighlightModal';

const styles = StyleSheet.create({
  modalBackground: {
    backgroundColor: colors.background,
    opacity: 1,
  },
  handleIndicator: {
    backgroundColor: '#FFFFFF80',
  },
  scrollViewContent: {
    gap: 24,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  textInput: {
    color: colors.white,
    fontSize: 16,
    height: 35,
    width: 150,
    alignSelf: 'center',
    paddingVertical: 8,
    borderWidth: 0,
    fontFamily: 'Metropolis-Regular',
    textAlign: 'center',
  },
});
