import {
  BottomSheetFlatList,
  type BottomSheetModal,
} from '@gorhom/bottom-sheet';
import React, { forwardRef } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors, Image, Pressable, Text } from '@/components/ui';
import { Modal } from '@/components/ui/modal';
import { dummyImage, verified } from '@/lib/images';

type ViewerUser = {
  id: string | number;
  name: string;
  avatar: string;
  username?: string;
};

type ViewersModalProps = {
  viewers: ViewerUser[];
  onDismiss?: () => void;
  isLoading?: boolean;
  error?: Error | null;
};

export const ViewersModal = forwardRef<BottomSheetModal, ViewersModalProps>(
  ({ viewers, onDismiss, isLoading, error }, ref) => {
    const handleUserPress = () => {
      // Navigate to user profile
    };

    const renderViewerItem = ({ item: viewer }: { item: ViewerUser }) => (
      <Pressable
        className="mb-4 flex-row items-center"
        onPress={() => handleUserPress()}
      >
        <Image
          source={viewer.avatar ? { uri: viewer.avatar } : dummyImage}
          className="size-16 rounded-full"
          contentFit="cover"
        />
        <View className="ml-3 flex-row items-center">
          <Text className="font-metropolis-medium text-base text-white">
            {viewer.name}
          </Text>
          <Image source={verified} className="ml-2 size-6" />
        </View>
      </Pressable>
    );

    return (
      <Modal
        ref={ref}
        snapPoints={['50%']}
        title="Viewers"
        onDismiss={onDismiss}
        backgroundStyle={styles.modalBackground}
        handleIndicatorStyle={styles.handleIndicator}
        showHeader={false}
      >
        <View className="flex-1 px-4 pt-8">
          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color={colors.white} />
              <Text className="mt-4 text-center font-metropolis-medium text-white/70">
                Loading viewers...
              </Text>
            </View>
          ) : error ? (
            <View className="flex-1 items-center justify-center">
              <Text className="text-center font-metropolis-medium text-white/70">
                Failed to load viewers
              </Text>
              <Text className="mt-2 text-center text-sm text-white/50">
                {error.message}
              </Text>
            </View>
          ) : viewers.length === 0 ? (
            <Text className="text-center font-metropolis-medium text-white/70">
              No viewers yet
            </Text>
          ) : (
            <>
              {/* Total viewers count */}
              <View className="mb-6">
                <Text className="font-metropolis-semibold text-xl text-white">
                  {viewers.length} {viewers.length === 1 ? 'Viewer' : 'Viewers'}
                </Text>
                {/* Separator line */}
                <View className="mt-3 h-px bg-white/20" />
              </View>

              <BottomSheetFlatList
                data={viewers}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderViewerItem}
                contentContainerStyle={{ paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
              />
            </>
          )}
        </View>
      </Modal>
    );
  }
);

ViewersModal.displayName = 'ViewersModal';

const styles = StyleSheet.create({
  modalBackground: {
    backgroundColor: colors.background,
    opacity: 0.95,
  },
  handleIndicator: {
    backgroundColor: colors.white,
    opacity: 0.5,
  },
});
