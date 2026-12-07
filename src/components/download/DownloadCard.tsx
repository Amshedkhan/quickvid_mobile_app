import React from 'react';
import {
  Alert,
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library/legacy';
import { HistoryItem } from '../../services/historyService';
import { useTheme } from '../../hooks/useTheme';
import { COLORS } from '../../constants/colors';
import { formatFileSize, formatDuration, formatDate, truncate } from '../../utils/formatters';
import { useActiveDownload } from '../../context/ActiveDownloadContext';

interface DownloadCardProps {
  item: HistoryItem;
  onRemove?: (id: string) => void;
}

function formatSpeed(bps: number): string {
  if (bps >= 1024 * 1024) return `${(bps / (1024 * 1024)).toFixed(1)} MB/s`;
  if (bps >= 1024) return `${(bps / 1024).toFixed(0)} KB/s`;
  return `${bps.toFixed(0)} B/s`;
}

export function DownloadCard({ item, onRemove }: DownloadCardProps) {
  const { colors, isDark } = useTheme();
  const { active } = useActiveDownload();

  const liveMatch = active?.jobId === item.jobId ? active : null;
  const livePhase = liveMatch?.phase;
  const liveProgress = liveMatch?.progress;

  const effectiveStatus = livePhase ?? item.status;
  const isDownloading = effectiveStatus === 'downloading';
  const isPaused = effectiveStatus === 'paused';
  const isCompleted = effectiveStatus === 'completed';
  const isFailed = effectiveStatus === 'failed';
  const isCancelled = effectiveStatus === 'cancelled';
  const isActive = isDownloading || isPaused;

  const bytesWritten = liveProgress?.bytesWritten ?? item.downloadedBytes ?? 0;
  const totalBytes = liveProgress?.totalBytes ?? item.totalBytes ?? 0;
  const pct = totalBytes > 0 ? Math.round((bytesWritten / totalBytes) * 100) : 0;

  const handleMenuPress = () => {
    const hasAsset = !!item.assetId;
    if (isActive && liveMatch) {
      Alert.alert('Download Options', undefined, [
        isDownloading
          ? { text: 'Pause', onPress: liveMatch.onPause }
          : { text: 'Resume', onPress: liveMatch.onResume },
        { text: 'Cancel', style: 'destructive', onPress: liveMatch.onCancel },
        { text: 'Dismiss', style: 'cancel' },
      ]);
      return;
    }
    if (hasAsset) {
      Alert.alert('Remove Download', 'What would you like to do?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove from History', onPress: () => onRemove?.(item.id) },
        {
          text: 'Delete from Device',
          style: 'destructive',
          onPress: async () => {
            try { await MediaLibrary.deleteAssetsAsync([item.assetId!]); } catch {}
            onRemove?.(item.id);
          },
        },
      ]);
    } else {
      Alert.alert('Remove', 'Remove this entry from history?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => onRemove?.(item.id) },
      ]);
    }
  };

  // Status display
  const statusColor = isCompleted
    ? COLORS.success
    : isFailed
    ? COLORS.error
    : isCancelled
    ? colors.textMuted
    : isPaused
    ? COLORS.warning
    : COLORS.primary;

  const statusIcon: React.ComponentProps<typeof Ionicons>['name'] = isCompleted
    ? 'checkmark-circle'
    : isFailed
    ? 'close-circle'
    : isCancelled
    ? 'ban-outline'
    : isPaused
    ? 'pause-circle'
    : 'cloud-download';

  const statusLabel = isCompleted
    ? 'Completed'
    : isFailed
    ? 'Failed'
    : isCancelled
    ? 'Cancelled'
    : isPaused
    ? 'Paused'
    : 'Downloading';

  // Meta line: "MP4 · 12.5 MB"
  const metaParts: string[] = [];
  if (item.format) metaParts.push(item.format.toUpperCase());
  if (item.fileSize && isCompleted) metaParts.push(formatFileSize(item.fileSize));
  else if (item.duration) metaParts.push(formatDuration(item.duration));
  const metaLine = metaParts.join(' · ');

  const dateStr = formatDate(item.downloadedAt);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, shadowColor: isDark ? 'transparent' : '#00000014' }]}>
      <View style={styles.row}>
        {/* Thumbnail */}
        <View style={styles.thumbWrap}>
          {item.thumbnail ? (
            <Image source={{ uri: item.thumbnail }} style={styles.thumb} resizeMode="cover" />
          ) : (
            <View style={[styles.thumb, styles.thumbPlaceholder, { backgroundColor: colors.inputBackground }]}>
              <Ionicons name="videocam-outline" size={22} color={colors.textMuted} />
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {truncate(item.videoTitle, 60)}
          </Text>

          {metaLine ? (
            <Text style={[styles.meta, { color: colors.textMuted }]}>{metaLine}</Text>
          ) : null}

          {/* Progress bar for active */}
          {isActive && totalBytes > 0 ? (
            <View style={[styles.progressTrack, { backgroundColor: colors.inputBackground }]}>
              <View
                style={[
                  styles.progressFill,
                  { backgroundColor: isPaused ? COLORS.warning : COLORS.primary, width: `${pct}%` },
                ]}
              />
            </View>
          ) : null}

          {/* Speed for active */}
          {isActive && liveProgress && liveProgress.speedBps > 0 ? (
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {formatFileSize(bytesWritten)}{totalBytes > 0 ? ` / ${formatFileSize(totalBytes)}` : ''}
              {' · '}{formatSpeed(liveProgress.speedBps)}
            </Text>
          ) : null}

          {/* Status row */}
          <View style={styles.statusRow}>
            <Ionicons name={statusIcon} size={14} color={statusColor} />
            <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
            <Text style={[styles.dot, { color: colors.textMuted }]}>·</Text>
            <Text style={[styles.dateText, { color: colors.textMuted }]}>{dateStr}</Text>
          </View>
        </View>

        {/* Three-dot menu */}
        {onRemove ? (
          <TouchableOpacity onPress={handleMenuPress} style={styles.menuBtn} hitSlop={8}>
            <Ionicons name="ellipsis-vertical" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },

  thumbWrap: { flexShrink: 0 },
  thumb: { width: 68, height: 52, borderRadius: 10 },
  thumbPlaceholder: { alignItems: 'center', justifyContent: 'center' },

  info: { flex: 1, gap: 3 },
  title: { fontSize: 14, fontWeight: '700', lineHeight: 19 },
  meta: { fontSize: 12, lineHeight: 16 },

  progressTrack: { height: 3, borderRadius: 2, overflow: 'hidden', marginVertical: 2 },
  progressFill: { height: '100%', borderRadius: 2 },

  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  statusText: { fontSize: 12, fontWeight: '600' },
  dot: { fontSize: 12 },
  dateText: { fontSize: 12 },

  menuBtn: { padding: 4 },
});
