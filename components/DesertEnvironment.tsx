// ============================================================
// RAHHAL | Subtle Saudi desert environment
// ============================================================

import React, { useEffect } from 'react';
import {
  StyleSheet,
  View,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Svg, {
  Circle,
  Path,
} from 'react-native-svg';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { Colors } from '../constants/tokens';

export const HOME_DESERT_IMAGE =
  'https://images.unsplash.com/photo-1605149343091-3e1c0b768b00?auto=format&fit=crop&q=88&w=1800';

const PARTICLES = [
  { top: 20, left: -8, size: 2, opacity: 0.16, distance: 0.62, delay: 0 },
  { top: 28, left: 14, size: 1.5, opacity: 0.1, distance: 0.48, delay: 0.15 },
  { top: 38, left: -3, size: 2.5, opacity: 0.12, distance: 0.7, delay: 0.32 },
  { top: 50, left: 20, size: 1.5, opacity: 0.1, distance: 0.52, delay: 0.45 },
  { top: 62, left: 4, size: 2, opacity: 0.12, distance: 0.58, delay: 0.2 },
  { top: 73, left: -10, size: 1.5, opacity: 0.08, distance: 0.42, delay: 0.6 },
  { top: 82, left: 34, size: 2, opacity: 0.08, distance: 0.5, delay: 0.08 },
];

function SandParticle({
  particle,
  wind,
  width,
}: {
  particle: (typeof PARTICLES)[number];
  wind: SharedValue<number>;
  width: number;
}) {
  const animatedStyle = useAnimatedStyle(() => {
    const cycle = (wind.value + particle.delay) % 1;
    return {
      opacity: particle.opacity,
      transform: [
        {
          translateX: cycle * (width + 120) * particle.distance,
        },
        { translateY: Math.sin(cycle * Math.PI * 2) * 5 },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          top: `${particle.top}%`,
          left: `${particle.left}%`,
          width: particle.size,
          height: particle.size,
          borderRadius: particle.size / 2,
        },
        animatedStyle,
      ]}
    />
  );
}

function DuneLightShift() {
  const shift = useSharedValue(0);
  const { width } = useWindowDimensions();

  useEffect(() => {
    shift.value = 0;
    shift.value = withRepeat(
      withTiming(1, {
        duration: 18000,
        easing: Easing.inOut(Easing.ease),
        reduceMotion: ReduceMotion.Never,
      }),
      -1,
      true,
      undefined,
      ReduceMotion.Never
    );
  }, [shift]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.08 + shift.value * 0.04,
    transform: [
      { translateX: -width * 0.18 + shift.value * width * 0.24 },
      { translateY: 16 - shift.value * 10 },
      { rotate: '-8deg' },
    ],
  }));

  return <Animated.View pointerEvents="none" style={[styles.lightSweep, animatedStyle]} />;
}

function WindSandOverlay({ opacity = 1 }: { opacity?: number }) {
  const wind = useSharedValue(0);
  const { width } = useWindowDimensions();

  useEffect(() => {
    wind.value = 0;
    wind.value = withRepeat(
      withTiming(1, {
        duration: 24000,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.Never,
      }),
      -1,
      false,
      undefined,
      ReduceMotion.Never
    );
  }, [wind]);

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { opacity }]}>
      <DuneLightShift />
      {PARTICLES.map((particle, index) => (
        <SandParticle
          key={index}
          particle={particle}
          wind={wind}
          width={width}
        />
      ))}
    </View>
  );
}

export function DesertPhotoBackground({ dim = 0.44 }: { dim?: number }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
      <ExpoImage
        source={{ uri: HOME_DESERT_IMAGE }}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        transition={300}
      />
      <View style={styles.photoWarmth} />
      <View style={[styles.photoDim, { backgroundColor: `rgba(23, 24, 20, ${dim})` }]} />
      <View style={styles.photoLowerShade} />
      <WindSandOverlay opacity={0.95} />
    </View>
  );
}

export function DesertHeroBackground() {
  return <DesertPhotoBackground dim={0.34} />;
}

export function EnvironmentalTexture({ style }: { style?: ViewStyle }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, styles.texture, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 360 720" preserveAspectRatio="none">
        <Path d="M-28 121C52 82 108 92 164 122C219 151 273 145 388 91" stroke={Colors.sandLight} strokeOpacity="0.035" strokeWidth="1.4" fill="none" />
        <Path d="M-42 203C45 160 116 172 172 207C235 247 291 238 394 184" stroke={Colors.sandLight} strokeOpacity="0.03" strokeWidth="1.2" fill="none" />
        <Path d="M-34 385C51 345 121 356 180 391C243 429 303 418 389 363" stroke={Colors.goldLight} strokeOpacity="0.025" strokeWidth="1.2" fill="none" />
        <Path d="M-40 557C45 517 113 525 181 559C249 592 307 582 392 531" stroke={Colors.sandLight} strokeOpacity="0.028" strokeWidth="1.1" fill="none" />
        {Array.from({ length: 42 }).map((_, index) => {
          const cx = (index * 47) % 360;
          const cy = (index * 83) % 720;
          return (
            <Circle
              key={index}
              cx={cx}
              cy={cy}
              r={index % 3 === 0 ? 0.9 : 0.55}
              fill={Colors.sandLight}
              opacity="0.026"
            />
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    backgroundColor: Colors.goldLight,
  },
  lightSweep: {
    position: 'absolute',
    left: '-12%',
    right: '-12%',
    bottom: '18%',
    height: 82,
    borderRadius: 41,
    backgroundColor: 'rgba(240, 200, 90, 0.26)',
  },
  photoWarmth: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(180, 103, 38, 0.18)',
  },
  photoDim: {
    ...StyleSheet.absoluteFillObject,
  },
  photoLowerShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '46%',
    backgroundColor: 'rgba(23, 24, 20, 0.36)',
  },
  texture: {
    opacity: 1,
  },
});
