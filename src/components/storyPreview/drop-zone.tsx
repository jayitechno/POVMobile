import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { View } from '@/components/ui';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Image area bounds (88% of screen height as per your image style)
const IMAGE_HEIGHT = screenHeight * 0.88;
const IMAGE_WIDTH = screenWidth;

// Drop zone bounds (bottom center of the image)
const DROP_ZONE_SIZE = 60;
const DROP_ZONE_X = (IMAGE_WIDTH - DROP_ZONE_SIZE) / 2;
const DROP_ZONE_Y = IMAGE_HEIGHT - DROP_ZONE_SIZE + 10;

type DropZoneProps = {
  isDragActive: boolean;
};

export function DropZone({ isDragActive }: DropZoneProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.6);

  React.useEffect(() => {
    if (isDragActive) {
      scale.value = withSpring(1.2);
      opacity.value = withSpring(1);
    } else {
      scale.value = withSpring(1);
      opacity.value = withSpring(0.6);
    }
  }, [isDragActive, scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: DROP_ZONE_X,
          top: DROP_ZONE_Y,
          width: DROP_ZONE_SIZE,
          height: DROP_ZONE_SIZE,
          zIndex: 50,
        },
        animatedStyle,
      ]}
    >
      <View className="flex-1 items-center justify-center rounded-full border-2 border-white/50 bg-black/40">
        <MaterialIcons name="delete" size={28} color="white" />
      </View>
    </Animated.View>
  );
}
