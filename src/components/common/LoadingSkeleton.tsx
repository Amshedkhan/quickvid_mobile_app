import React, { useEffect, useState } from 'react';
import { Animated, View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export function LoadingSkeleton({ width = '100%', height = 16, borderRadius = 8, style }: SkeletonProps) {
  const { colors } = useTheme();
  const [animation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(animation, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(animation, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [animation]);

  const opacity = animation.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });

  return (
    <Animated.View
      style={[
        {
          width: width as number,
          height,
          borderRadius,
          backgroundColor: colors.skeletonBase,
          opacity,
        },
        style as ViewStyle,
      ]}
    />
  );
}

export function VideoCardSkeleton() {
  return (
    <View style={skeletonStyles.card}>
      <LoadingSkeleton height={180} borderRadius={12} />
      <View style={skeletonStyles.info}>
        <LoadingSkeleton height={16} width="85%" />
        <LoadingSkeleton height={13} width="55%" style={{ marginTop: 8 }} />
        <LoadingSkeleton height={13} width="40%" style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  card: { gap: 0 },
  info: { padding: 12, gap: 2 },
});
