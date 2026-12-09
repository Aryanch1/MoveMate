import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * MoveMate mark: a packing box. Also the refresh motif: the tape stripe
 * seals across the top as you pull or while a refresh runs (fill 0 to 1).
 */
export function BoxMark({ size = 44, fill = 0 }: { size?: number; fill?: number }) {
  const tapeWidth = 6 + fill * 22;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Rect x={8} y={14} width={32} height={26} rx={4} fill="#E9C893" stroke={palette.espresso} strokeWidth={3} />
        <Rect x={24 - tapeWidth / 2} y={14} width={tapeWidth} height={26} fill={palette.tape} opacity={0.85} />
        <Path d="M8 20 h32" stroke={palette.espresso} strokeWidth={2.4} />
        <Rect x={13} y={26} width={11} height={8} rx={1.5} fill="#FFFCF6" stroke={palette.espresso} strokeWidth={1.8} />
        <Path d="M16 30 h5" stroke={palette.amber} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    </View>
  );
}
export const LanternMark = BoxMark;
export const CareCircleMark = BoxMark;
