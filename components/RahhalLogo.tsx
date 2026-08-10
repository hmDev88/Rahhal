// ============================================================
// RAHHAL | RahhalLogo SVG Component
// Native brand mark: golden palm, dune curves, and gateway arch
// ============================================================

import React from 'react';
import Svg, { Path, G, Rect } from 'react-native-svg';
import { Colors } from '../constants/tokens';

interface Props {
  size?: number;
  color?: string;
  bgColor?: string;
  showBackground?: boolean;
}

export function RahhalLogo({
  size = 40,
  color = Colors.gold,
  bgColor = Colors.inkDeep,
  showBackground = false,
}: Props) {
  const radius = size * 0.18;

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      {showBackground && (
        <Rect width="100" height="100" rx={radius} fill={bgColor} />
      )}

      <G stroke={color} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path
          d="M24 79V45C24 27 35 16 50 16C65 16 76 27 76 45V79"
          strokeWidth="5.5"
        />
        <Path
          d="M34 78V47C34 35 40 28 50 28C60 28 66 35 66 47V78"
          strokeWidth="2.75"
          opacity="0.58"
        />

        <Path d="M50 70V35" strokeWidth="4.2" />
        <Path d="M50 39C42 32 34 30 28 34" strokeWidth="3.4" />
        <Path d="M50 39C58 32 66 30 72 34" strokeWidth="3.4" />
        <Path d="M50 35C45 28 39 25 34 26" strokeWidth="3.1" />
        <Path d="M50 35C55 28 61 25 66 26" strokeWidth="3.1" />
        <Path d="M50 34C50 28 50 23 50 20" strokeWidth="3.1" />

        <Path
          d="M16 73C29 62 41 62 54 73C66 83 79 81 88 70"
          strokeWidth="4.8"
        />
        <Path
          d="M21 84C35 76 50 77 63 84C74 90 84 88 91 82"
          strokeWidth="3.2"
          opacity="0.58"
        />
      </G>
    </Svg>
  );
}
