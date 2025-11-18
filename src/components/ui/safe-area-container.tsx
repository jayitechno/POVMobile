import * as React from 'react';
import { View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type SafeAreaContainerProps = ViewProps & {
  /** Additional padding to add to the bottom safe area inset */
  bottomPadding?: number;
  /** Additional padding to add to the top safe area inset */
  topPadding?: number;
  /** Additional padding to add to the left safe area inset */
  leftPadding?: number;
  /** Additional padding to add to the right safe area inset */
  rightPadding?: number;
  /** Apply safe area insets to all edges */
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
};

export function SafeAreaContainer({
  style,
  bottomPadding = 0,
  topPadding = 0,
  leftPadding = 0,
  rightPadding = 0,
  edges = ['bottom'],
  ...props
}: SafeAreaContainerProps) {
  const insets = useSafeAreaInsets();

  const safeAreaStyle = React.useMemo(() => {
    const padding: {
      paddingTop?: number;
      paddingBottom?: number;
      paddingLeft?: number;
      paddingRight?: number;
    } = {};

    if (edges.includes('top')) {
      padding.paddingTop = insets.top + topPadding;
    }
    if (edges.includes('bottom')) {
      padding.paddingBottom = insets.bottom + bottomPadding;
    }
    if (edges.includes('left')) {
      padding.paddingLeft = insets.left + leftPadding;
    }
    if (edges.includes('right')) {
      padding.paddingRight = insets.right + rightPadding;
    }

    return padding;
  }, [insets, bottomPadding, topPadding, leftPadding, rightPadding, edges]);

  return <View style={[safeAreaStyle, style]} {...props} />;
}
