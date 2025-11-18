import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Circle } from 'react-native-svg';

import colors from '../colors';

type MoreDotsProps = SvgProps & {
  size?: number;
};

export const MoreDots = ({
  color = colors.neutral[500],
  size = 24,
  ...props
}: MoreDotsProps) => (
  <Svg width={size} height={size} fill="none" viewBox="0 0 24 24" {...props}>
    <Circle cx="12" cy="5" r="2" fill={color} />
    <Circle cx="12" cy="12" r="2" fill={color} />
    <Circle cx="12" cy="19" r="2" fill={color} />
  </Svg>
);
