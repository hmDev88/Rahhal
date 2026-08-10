// ============================================================
// RAHHAL | Expo image wrapper with loading and fallback states
// ============================================================

import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { ImageOff } from 'lucide-react-native';
import { Colors, Radius, Spacing } from '../constants/tokens';

interface RahhalImageProps {
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  contentFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  fallbackLabel?: string;
  children?: React.ReactNode;
}

export function RahhalImage({
  uri,
  style,
  imageStyle,
  contentFit = 'cover',
  fallbackLabel,
  children,
}: RahhalImageProps) {
  const [loading, setLoading] = useState(Boolean(uri));
  const [failed, setFailed] = useState(!uri);

  return (
    <View style={[styles.frame, style]}>
      {!failed && uri ? (
        <ExpoImage
          source={{ uri }}
          style={[StyleSheet.absoluteFillObject, imageStyle]}
          contentFit={contentFit}
          transition={220}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setFailed(true);
          }}
          accessibilityLabel={fallbackLabel}
        />
      ) : (
        <View style={styles.fallback}>
          <ImageOff size={22} color={Colors.goldMuted} strokeWidth={1.7} />
        </View>
      )}

      {loading && !failed && (
        <View style={styles.loading}>
          <ActivityIndicator size="small" color={Colors.goldLight} />
        </View>
      )}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: Colors.inkLight,
  },
  fallback: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.goldSurface,
    padding: Spacing.px3,
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.overlayLight,
    borderRadius: Radius.md,
  },
});
