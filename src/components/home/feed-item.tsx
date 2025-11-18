import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useState } from 'react';
import { Dimensions, FlatList, StyleSheet, View as RNView } from 'react-native';

import type { HomeFeedPost, PostMedia } from '@/api/posts/types';
import { colors, View } from '@/components/ui';

import { FeedActions } from './feed-actions';
import { FeedContent } from './feed-content';

const { width: screenWidth } = Dimensions.get('window');

type Props = {
  post: HomeFeedPost;
  isActive: boolean;
  storyViewHeight: number;
  itemHeight: number; // Add this prop
};

export function FeedItem({ post, isActive, itemHeight }: Props) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const hasMultipleMedia = post.media.length > 1;

  // Get the active media item
  const activeMedia = post.media[activeMediaIndex];
  const isVideo = activeMedia?.media_type === 'video';

  const player = useVideoPlayer(isVideo ? activeMedia.file : '', (player) => {
    player.loop = true;
    player.muted = true;
  });

  useEffect(() => {
    if (isVideo && isActive) {
      player.play();
    } else if (isVideo) {
      player.pause();
    }
  }, [isActive, player, post.id, isVideo, activeMediaIndex]);

  // Convert post data to feed format for existing components
  const feedData = {
    id: post.id.toString(),
    videoUri: activeMedia?.file || '',
    userAvatar: post.user?.profile_image || '',
    username: post.user?.username || '',
    userId: post.user?.id || 0,
    name: post.user?.name || '',
    caption: post.caption,
    likes: post.total_likes,
    comments: post.total_comments,
    hashtags: [],
    isVerified: post.user?.is_verified || false,
    isLiked: post.is_liked,
  };

  const renderMediaItem = ({ item }: { item: PostMedia }) => {
    const isMediaVideo = item.media_type === 'video';
    const isActiveMedia = item.order === activeMedia?.order;

    return (
      <RNView style={{ width: screenWidth, height: '100%' }}>
        {isMediaVideo && isActiveMedia ? (
          <VideoView
            style={{ flex: 1 }}
            player={player}
            allowsFullscreen={false}
            allowsPictureInPicture={false}
            contentFit="cover"
            nativeControls={false}
          />
        ) : (
          <Image
            source={{ uri: isMediaVideo ? item.thumbnail : item.file }}
            style={{ flex: 1 }}
            contentFit="cover"
          />
        )}
      </RNView>
    );
  };

  const handleViewableItemsChanged = ({ viewableItems }: any) => {
    if (viewableItems.length > 0 && viewableItems[0].item) {
      const newIndex = post.media.findIndex(
        (media) => media.order === viewableItems[0].item.order
      );
      if (newIndex !== -1 && newIndex !== activeMediaIndex) {
        setActiveMediaIndex(newIndex);
      }
    }
  };

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };

  return (
    <View
      style={{
        height: itemHeight, // Use the passed height
        backgroundColor: colors.background,
      }}
      className="relative"
    >
      {hasMultipleMedia ? (
        <FlatList
          data={post.media}
          renderItem={renderMediaItem}
          keyExtractor={(item) => item.id.toString()}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={handleViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />
      ) : (
        <>
          {isVideo ? (
            <VideoView
              style={{ flex: 1 }}
              player={player}
              allowsFullscreen={false}
              allowsPictureInPicture={false}
              contentFit="cover"
              nativeControls={false}
            />
          ) : (
            <Image
              source={{ uri: activeMedia?.file }}
              style={{ flex: 1 }}
              contentFit="cover"
            />
          )}
        </>
      )}

      {/* Media pagination indicators */}
      {hasMultipleMedia && (
        <View style={styles.paginationContainer}>
          <View style={styles.paginationBackground}>
            {post.media.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  index === activeMediaIndex
                    ? styles.activeDot
                    : styles.inactiveDot,
                ]}
              />
            ))}
          </View>
        </View>
      )}

      <FeedActions feed={feedData} />
      <FeedContent feed={feedData} />
    </View>
  );
}

const styles = StyleSheet.create({
  paginationContainer: {
    position: 'absolute',
    top: 16,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  paginationBackground: {
    flexDirection: 'row',
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  paginationDot: {
    marginHorizontal: 2,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    backgroundColor: 'white',
  },
  inactiveDot: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
});
