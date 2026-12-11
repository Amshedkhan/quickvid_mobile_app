import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { VideoInfo } from '../../services/videoService';
import { useTheme } from '../../hooks/useTheme';
import { VideoThumbnail } from './VideoThumbnail';
import { formatViewCount, truncate } from '../../utils/formatters';
import { Card } from '../common/Card';

interface VideoInfoCardProps {
  info: VideoInfo;
}

export function VideoInfoCard({ info }: VideoInfoCardProps) {
  const { colors } = useTheme();

  return (
    <Card padding={0} style={styles.card}>
      <VideoThumbnail uri={info.thumbnail} duration={info.duration} borderRadius={0} height={210} />
      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.text }]}>{info.title}</Text>
        <View style={styles.meta}>
          <MetaItem icon="person-outline" text={info.uploader} color={colors.textSecondary} />
          {info.view_count != null && info.view_count > 0 ? (
            <MetaItem
              icon="eye-outline"
              text={`${formatViewCount(info.view_count)} views`}
              color={colors.textSecondary}
            />
          ) : null}
        </View>
      </View>
    </Card>
  );
}

function MetaItem({
  icon,
  text,
  color,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
  color: string;
}) {
  return (
    <View style={metaStyles.item}>
      <Ionicons name={icon} size={14} color={color} />
      <Text style={[metaStyles.text, { color }]} numberOfLines={1}>
        {truncate(text, 40)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  body: { padding: 14, gap: 8 },
  title: { fontSize: 16, fontWeight: '700', lineHeight: 22 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});

const metaStyles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  text: { fontSize: 13 },
});
