import { AntDesign, Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';

import { queryClient } from '@/api';
import { useCreatePost } from '@/api/posts';
import { SelectableEmojiRow } from '@/components/home/selectable-emoji-row';
import {
  AnimatedView,
  Button,
  ControlledInput,
  Image,
  showSuccessMessage,
  Text,
} from '@/components/ui';
import { useTaggedPeople } from '@/lib/tagged-people';

// Emoji data for API mapping
const emojiData = [
  { id: '1', emoji: '😂', label: 'Face with Tears of Joy' },
  { id: '2', emoji: '❤️', label: 'Red Heart' },
  { id: '3', emoji: '🤔', label: 'Thinking Face' },
  { id: '4', emoji: '😭', label: 'Loudly Crying Face' },
  { id: '5', emoji: '🙌', label: 'Raising Hands' },
  { id: '6', emoji: '🔥', label: 'Fire' },
  { id: '7', emoji: '💯', label: 'Hundred Points' },
  { id: '8', emoji: '✨', label: 'Sparkles' },
  { id: '9', emoji: '👍', label: 'Thumbs Up' },
  { id: '10', emoji: '🎉', label: 'Party Popper' },
];

const schema = z.object({
  caption: z.string().optional(),
  location: z.string().optional(),
  selectedEmoji: z.string().optional(),
});

type FormType = z.infer<typeof schema>;

type PostFormProps = {
  control: any;
  selectedEmoji: string | null;
  onEmojiSelect: (emoji: any) => void;
};

const handleAddLocation = () => {
  router.push('/(app)/add-location');
};

const handleTag = () => {
  router.push({
    pathname: '/(app)/tag-people',
    params: { imageIndex: '0' }, // Posts use image index 0
  });
};

function PostForm({ control, selectedEmoji, onEmojiSelect }: PostFormProps) {
  return (
    <View className="mt-8 flex-1 px-6">
      <AnimatedView index={1}>
        <Pressable className="mb-8 flex-row items-center">
          <Ionicons name="musical-notes-outline" size={24} color="white" />
          <Text className="ml-2 font-metropolis-medium text-lg text-white">
            Add music
          </Text>
        </Pressable>
      </AnimatedView>

      <AnimatedView index={2}>
        <Pressable className="mb-8 flex-row items-center" onPress={handleTag}>
          <AntDesign name="user" size={20} color="white" />
          <Text className="ml-2 font-metropolis-medium text-lg text-white">
            Tag people
          </Text>
        </Pressable>
      </AnimatedView>

      <AnimatedView index={3}>
        <Pressable
          className="mb-6 flex-row items-center"
          onPress={handleAddLocation}
        >
          <Ionicons name="location-outline" size={20} color="white" />
          <Text className="ml-2 font-metropolis-medium text-lg text-white">
            Add location
          </Text>
        </Pressable>
      </AnimatedView>

      <AnimatedView index={4}>
        <SelectableEmojiRow
          selectedEmojiId={selectedEmoji}
          onEmojiSelect={onEmojiSelect}
        />
      </AnimatedView>

      <AnimatedView index={5}>
        <ControlledInput
          testID="post-caption-input"
          control={control}
          name="caption"
          placeholder="Add a caption..."
          multiline
          numberOfLines={4}
          label="Caption"
          style={{ height: 100, textAlignVertical: 'top' }}
        />
      </AnimatedView>
    </View>
  );
}

type MediaPreviewProps = {
  mediaUrl: string;
  isVideo: boolean;
};

function MediaPreview({ mediaUrl, isVideo }: MediaPreviewProps) {
  const player = useVideoPlayer(isVideo ? mediaUrl : '', (player) => {
    player.pause();
  });

  return (
    <AnimatedView index={0}>
      <View className="h-80">
        {isVideo ? (
          <VideoView
            player={player}
            style={{ width: '100%', height: '100%' }}
            contentFit="contain"
            nativeControls={false}
            allowsFullscreen={false}
            allowsPictureInPicture={false}
          />
        ) : (
          <Image
            source={{ uri: mediaUrl }}
            className="size-full"
            contentFit="contain"
          />
        )}
      </View>
    </AnimatedView>
  );
}

export default function CreatePostScreen() {
  const {
    uploadedFileUrl,
    uploadedId,
    isVideo: isVideoString,
  } = useLocalSearchParams<{
    mediaUri?: string;
    isVideo?: string;
    uploadedFileUrl?: string;
    uploadedId?: string;
  }>();

  // Convert string parameter back to boolean
  const isVideo = isVideoString === 'true';

  const insets = useSafeAreaInsets();
  const createPostMutation = useCreatePost();
  const { getTaggedPeopleForImage, clearTaggedPeopleForImage } =
    useTaggedPeople();

  // Posts use image index 0
  const POST_IMAGE_INDEX = 0;
  const taggedPeople = getTaggedPeopleForImage(POST_IMAGE_INDEX);

  // State for selected emoji
  const [selectedEmoji, setSelectedEmoji] = React.useState<string | null>(null);

  const handleEmojiSelect = (emoji: any) => {
    setSelectedEmoji(emoji?.id || null);
  };

  const { handleSubmit, control } = useForm<FormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      caption: '',
      location: '',
      selectedEmoji: '',
    },
  });

  const onSubmit = async (data: FormType) => {
    if (!uploadedId) {
      return;
    }

    try {
      // Find the selected emoji data
      const selectedEmojiData = emojiData.find(
        (emoji) => emoji.id === selectedEmoji
      );
      const emojiValue = selectedEmojiData?.emoji || '';

      const postData = {
        id: [parseInt(uploadedId)],
        caption: data.caption || '',
        location: data.location || '',
        post_type: isVideo ? 'reel' : 'post',
        tag_users: taggedPeople.map((user) => ({
          post_media: parseInt(uploadedId),
          tag_user: [user.user_id],
          position_x: user.position?.x || 0,
          position_y: user.position?.y || 0,
        })),
        emojis: emojiValue,
      };
      console.log('Create post data--->', postData);
      const response = await createPostMutation.mutateAsync(postData);

      // Invalidate queries AFTER successful post creation
      queryClient.invalidateQueries({
        queryKey: ['profile', 'my-profile'],
      });
      queryClient.invalidateQueries({
        queryKey: ['profile', 'current-user-posts'],
      });

      showSuccessMessage(response?.message);
      clearTaggedPeopleForImage(POST_IMAGE_INDEX);
      router.dismissAll();
      router.replace('/(tabs)/');
    } catch (error) {
      console.log('Error creating post:', error);
    }
  };

  console.log('isVideo', uploadedFileUrl);

  return (
    <View className="flex-1">
      <KeyboardAwareScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {uploadedFileUrl && (
          <MediaPreview mediaUrl={uploadedFileUrl} isVideo={isVideo} />
        )}
        <PostForm
          control={control}
          selectedEmoji={selectedEmoji}
          onEmojiSelect={handleEmojiSelect}
        />
        <View className="px-6" style={{ paddingBottom: insets.bottom + 20 }}>
          <AnimatedView index={6}>
            <Button
              label="Share"
              onPress={handleSubmit(onSubmit)}
              loading={createPostMutation.isPending}
            />
          </AnimatedView>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}
