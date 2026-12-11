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
import { formatFileSize, formatDuration, formatRelativeDate, truncate } from '../../utils/formatters';
import { useActiveDownload } from '../../context/ActiveDownloadContext';
import { PlatformIcon, PLATFORM_COLORS } from '../common/PlatformIcon';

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
    ? '#1FAA3C'
    : isFailed
    ? '#EF4444'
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
    ? 'close-circle-outline'
    : isPaused
    ? 'time-outline'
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

  const dateStr = formatRelativeDate(item.downloadedAt);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: isDark ? colors.border : '#ECEAF0', shadowColor: isDark ? 'transparent' : '#000' }]}>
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
          {/* Play overlay */}
          <View style={styles.playOverlay}>
            <View style={styles.playOverlayCircle}>
              <Ionicons name="play" size={10} color="#fff" style={{ marginLeft: 1 }} />
            </View>
          </View>
          {/* Platform badge */}
          {item.platform ? (
            <View style={[styles.platformBadge, { backgroundColor: PLATFORM_COLORS[item.platform] ?? PLATFORM_COLORS.unknown }]}>
              <PlatformIcon platform={item.platform} size={11} color="#fff" />
            </View>
          ) : null}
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
          {isActive ? (
            <View style={[styles.progressTrack, { backgroundColor: colors.inputBackground }]}>
              {totalBytes > 0 ? (
                <View
                  style={[
                    styles.progressFill,
                    { backgroundColor: isPaused ? COLORS.warning : COLORS.primary, width: `${pct}%` },
                  ]}
                />
              ) : (
                // Indeterminate fill at ~40% width to signal pending size
                <View style={[styles.progressFill, { backgroundColor: COLORS.primary, width: '40%', opacity: 0.5 }]} />
              )}
            </View>
          ) : null}

          {/* Speed / bytes for active */}
          {isActive ? (
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {totalBytes > 0
                ? `${pct}% · ${formatFileSize(bytesWritten)} / ${formatFileSize(totalBytes)}`
                : formatFileSize(bytesWritten) || 'Starting…'}
              {liveProgress && liveProgress.speedBps > 0 ? ` · ${formatSpeed(liveProgress.speedBps)}` : ''}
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

        {/* Menu / trash button */}
        {onRemove ? (
          isActive ? (
            <TouchableOpacity onPress={handleMenuPress} style={styles.menuBtn} hitSlop={8}>
              <Ionicons name="ellipsis-vertical" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => {
                if (item.assetId) {
                  Alert.alert('Remove Download', 'What would you like to do?', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Remove from History', onPress: () => onRemove(item.id) },
                    {
                      text: 'Delete from Device',
                      style: 'destructive',
                      onPress: async () => {
                        try { await MediaLibrary.deleteAssetsAsync([item.assetId!]); } catch {}
                        onRemove(item.id);
                      },
                    },
                  ]);
                } else {
                  Alert.alert('Remove', 'Remove this entry from history?', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Remove', style: 'destructive', onPress: () => onRemove(item.id) },
                  ]);
                }
              }}
              style={styles.menuBtn}
              hitSlop={8}
            >
              <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 17,
    marginBottom: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
    minHeight: 91,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },

  thumbWrap: { flexShrink: 0, position: 'relative' },
  thumb: { width: 112, height: 74, borderRadius: 11 },
  thumbPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  playOverlayCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  info: { flex: 1, gap: 4 },
  title: { fontSize: 15, fontWeight: '700', lineHeight: 20 },
  meta: { fontSize: 13, lineHeight: 17 },

  progressTrack: { height: 3, borderRadius: 2, overflow: 'hidden', marginVertical: 2 },
  progressFill: { height: '100%', borderRadius: 2 },

  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  statusText: { fontSize: 13, fontWeight: '600' },
  dot: { fontSize: 13 },
  dateText: { fontSize: 12, textDecorationLine: 'underline' },

  menuBtn: { padding: 4 },

  platformBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
