import * as React from 'react';
import type { ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

type Props = {
  children: React.ReactNode;
  entering?: any;
  delay?: number;
  duration?: number;
  index?: number;
  style?: ViewStyle;
  springify?: boolean;
  damping?: number;
  stiffness?: number;
};

export const AnimatedView = ({
  children,
  entering = FadeInDown,
  delay = 0,
  duration = 600,
  index = 0,
  style = {},
  springify = true,
  damping = 12,
  stiffness = 100,
}: Props) => {
  // Calculate staggered delay based on index
  const calculatedDelay = delay + index * 50;

  // Create animation with delay, duration, and optional spring animation
  const animation = React.useMemo(() => {
    let animationChain = entering.delay(calculatedDelay).duration(duration);

    if (springify) {
      animationChain = animationChain
        .springify()
        .damping(damping)
        .stiffness(stiffness);
    }

    return animationChain;
  }, [entering, calculatedDelay, duration, springify, damping, stiffness]);

  return (
    <Animated.View entering={animation} style={style}>
      {children}
    </Animated.View>
  );
};
