import React from 'react';
import { View, Image, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { formatDuration } from '../../utils/formatters';

interface VideoThumbnailProps {
  uri?: string;
  duration?: number;
  borderRadius?: number;
  height?: number;
}

export function VideoThumbnail({ uri, duration, borderRadius = 12, height = 200 }: VideoThumbnailProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { height, borderRadius }]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={[styles.image, { borderRadius }]}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.placeholder, { backgroundColor: colors.inputBackground, borderRadius }]}>
          <Ionicons name="play-circle-outline" size={56} color={colors.textMuted} />
        </View>
      )}
      {duration != null && duration > 0 ? (
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatDuration(duration)}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden', position: 'relative' },
  image: { width: '100%', height: '100%' },
  placeholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  durationText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
