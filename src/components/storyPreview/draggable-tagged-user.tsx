import React from 'react';
import { Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Text, View } from '@/components/ui';
import type { TaggedPerson } from '@/lib/tagged-people';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Image area bounds (88% of screen height as per your image style)
const IMAGE_HEIGHT = screenHeight * 0.88;
const IMAGE_WIDTH = screenWidth;
const TAG_WIDTH = 120; // Approximate tag width
const TAG_HEIGHT = 40; // Approximate tag height

// Drop zone bounds (bottom center of the image)
const DROP_ZONE_SIZE = 60;
const DROP_ZONE_X = (IMAGE_WIDTH - DROP_ZONE_SIZE) / 2;
const DROP_ZONE_Y = IMAGE_HEIGHT - DROP_ZONE_SIZE + 10;

type DraggableTaggedUserProps = {
  user: TaggedPerson;
  initialX?: number;
  initialY?: number;
  onPositionDrop?: (userId: number, x: number, y: number) => void;
  onDelete?: (userId: number) => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
};

function clampPosition(value: number, min: number, max: number): number {
  'worklet';
  return Math.max(min, Math.min(max, value));
}

function isInDropZone(x: number, y: number): boolean {
  'worklet';
  // Use center of the tag for collision detection
  const tagCenterX = x + TAG_WIDTH / 2;
  const tagCenterY = y + TAG_HEIGHT / 2;

  return (
    tagCenterX >= DROP_ZONE_X - 20 &&
    tagCenterX <= DROP_ZONE_X + DROP_ZONE_SIZE + 20 &&
    tagCenterY >= DROP_ZONE_Y - 20 &&
    tagCenterY <= DROP_ZONE_Y + DROP_ZONE_SIZE + 20
  );
}

export function DraggableTaggedUser({
  user,
  initialX = 100,
  initialY = 200,
  onPositionDrop,
  onDelete,
  onDragStart,
  onDragEnd,
}: DraggableTaggedUserProps) {
  // Track current position (this will be updated after each drag)
  const currentX = useSharedValue(initialX);
  const currentY = useSharedValue(initialY);

  // Track translation during drag
  const translateX = useSharedValue(initialX);
  const translateY = useSharedValue(initialY);
  const rotation = useSharedValue(0);
  const savedRotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const isDragging = useSharedValue(false);

  const updatePositionOnDrop = (x: number, y: number) => {
    if (onPositionDrop) {
      onPositionDrop(user.user_id, x, y);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(user.user_id);
    }
  };

  const handleDragStart = () => {
    if (onDragStart) {
      onDragStart();
    }
  };

  const handleDragEnd = () => {
    if (onDragEnd) {
      onDragEnd();
    }
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      isDragging.value = true;
      scale.value = withSpring(1.1);
      runOnJS(handleDragStart)();
    })
    .onUpdate((event) => {
      // Calculate new position
      const newX = currentX.value + event.translationX;
      const newY = currentY.value + event.translationY;

      // Clamp position to stay within image bounds
      translateX.value = clampPosition(newX, 0, IMAGE_WIDTH - TAG_WIDTH);
      translateY.value = clampPosition(newY, 0, IMAGE_HEIGHT - TAG_HEIGHT);

      // Check if in drop zone and provide visual feedback
      const inDropZone = isInDropZone(translateX.value, translateY.value);
      scale.value = withSpring(inDropZone ? 0.8 : 1.1);

      // Don't call any callbacks during drag to prevent re-renders
    })
    .onEnd(() => {
      isDragging.value = false;
      scale.value = withSpring(1);
      runOnJS(handleDragEnd)();

      // Check if dropped in delete zone
      const inDropZone = isInDropZone(translateX.value, translateY.value);

      if (inDropZone) {
        runOnJS(handleDelete)();
      } else {
        // Update current position to final position
        currentX.value = translateX.value;
        currentY.value = translateY.value;

        // Now update the store with final position (onDrop)
        runOnJS(updatePositionOnDrop)(translateX.value, translateY.value);
      }
    });

  const rotationGesture = Gesture.Rotation()
    .onUpdate((event) => {
      rotation.value = savedRotation.value + event.rotation;
    })
    .onEnd(() => {
      savedRotation.value = rotation.value;
    });

  // Allow simultaneous drag and rotation
  const combinedGesture = Gesture.Simultaneous(panGesture, rotationGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotation.value}rad` },
      { scale: scale.value },
    ],
  }));

  return (
    <GestureDetector gesture={combinedGesture}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            zIndex: 100,
          },
          animatedStyle,
        ]}
      >
        <View className="flex-row items-center rounded-lg bg-black/40 px-6 py-2">
          <Text className="font-metropolis-medium text-lg text-white">
            @{user.username}
          </Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
