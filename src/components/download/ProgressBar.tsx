import React, { useEffect, useState } from 'react';
import { View, Animated, StyleSheet, Text } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useTheme } from '../../hooks/useTheme';

interface ProgressBarProps {
  progress: number; // 0–100
  showLabel?: boolean;
  color?: string;
  height?: number;
  animated?: boolean; // adds shimmer + pulse when true
}

export function ProgressBar({
  progress,
  showLabel = true,
  color = COLORS.primary,
  height = 8,
  animated: isAnimated = false,
}: ProgressBarProps) {
  const { colors } = useTheme();
  const [fillAnim] = useState(() => new Animated.Value(0));
  const [shimmerAnim] = useState(() => new Animated.Value(-1));
  const [pulseAnim] = useState(() => new Animated.Value(1));
  const [indeterminateAnim] = useState(() => new Animated.Value(-0.4));

  const isIndeterminate = isAnimated && progress === 0;

  useEffect(() => {
    Animated.timing(fillAnim, {
      toValue: Math.min(Math.max(progress, 0), 100) / 100,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [progress, fillAnim]);

  // Shimmer sweep across the fill
  useEffect(() => {
    if (!isAnimated) return;
    const shimmer = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: -1,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    shimmer.start();
    return () => shimmer.stop();
  }, [isAnimated, shimmerAnim]);

  // Pulse glow on the dot
  useEffect(() => {
    if (!isAnimated) return;
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.5, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [isAnimated, pulseAnim]);

  // Indeterminate sliding bar when progress = 0
  useEffect(() => {
    if (!isIndeterminate) return;
    const slide = Animated.loop(
      Animated.timing(indeterminateAnim, {
        toValue: 1,
        duration: 1400,
        useNativeDriver: false,
      })
    );
    slide.start();
    return () => slide.stop();
  }, [isIndeterminate, indeterminateAnim]);

  const widthInterpolated = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-100%', '200%'],
  });

  const indeterminateLeft = indeterminateAnim.interpolate({
    inputRange: [-0.4, 1],
    outputRange: ['-40%', '100%'],
  });

  return (
    <View style={styles.wrapper}>
      <View style={[styles.track, { backgroundColor: colors.inputBackground, height }]}>
        {isIndeterminate ? (
          // Sliding indeterminate bar
          <Animated.View
            style={[
              styles.indeterminate,
              { backgroundColor: color, height, left: indeterminateLeft, width: '40%' },
            ]}
          />
        ) : (
          // Normal fill with optional shimmer
          <Animated.View
            style={[styles.fill, { width: widthInterpolated, backgroundColor: color, height }]}
          >
            {isAnimated ? (
              <Animated.View
                style={[
                  styles.shimmer,
                  { transform: [{ translateX: shimmerTranslate }] },
                ]}
              />
            ) : null}
          </Animated.View>
        )}
      </View>

      {showLabel && !isIndeterminate ? (
        <View style={styles.labelRow}>
          {isAnimated ? (
            <Animated.View style={[styles.pulseDot, { backgroundColor: color, opacity: pulseAnim }]} />
          ) : null}
          <Text style={[styles.label, { color: colors.textSecondary }]}>
            {isAnimated && progress === 0 ? 'Starting...' : `${Math.round(progress)}%`}
          </Text>
        </View>
      ) : null}

      {isIndeterminate && showLabel ? (
        <View style={styles.labelRow}>
          <Animated.View style={[styles.pulseDot, { backgroundColor: color, opacity: pulseAnim }]} />
          <Text style={[styles.label, { color: colors.textSecondary }]}>Waiting...</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 8 },
  track: { borderRadius: 100, overflow: 'hidden', width: '100%' },
  fill: { borderRadius: 100, overflow: 'hidden', position: 'relative' },
  indeterminate: { position: 'absolute', borderRadius: 100 },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '40%',
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: 100,
  },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  pulseDot: { width: 7, height: 7, borderRadius: 4 },
  label: { fontSize: 12, fontWeight: '600' },
});
