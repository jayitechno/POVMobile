import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export function Camera({ color = '#000', ...props }: SvgProps) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M14.12 4H9.88L8.94 2.55A1 1 0 0 0 8.06 2H5.94a1 1 0 0 0-.88.55L4.12 4H2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2.12L18.94 2.55a1 1 0 0 0-.88-.55h-2.12a1 1 0 0 0-.88.55L14.12 4ZM12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z"
        fill={color}
      />
    </Svg>
  );
}
