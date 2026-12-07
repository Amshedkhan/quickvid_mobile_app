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
import { formatRelativeDate, formatFileSize, formatDuration, truncate } from '../../utils/formatters';
import { Card } from '../common/Card';
import { PlatformIcon } from '../common/PlatformIcon';
import { useActiveDownload } from '../../context/ActiveDownloadContext';

interface DownloadCardProps {
  item: HistoryItem;
  onRemove?: (id: string) => void;
}

const PLATFORM_COLORS: Record<string, string> = {
  youtube:   '#FF0000',
  instagram: '#E1306C',
  tiktok:    '#010101',
  facebook:  '#1877F2',
  unknown:   '#6B7280',
};

const PLATFORM_NAMES: Record<string, string> = {
  youtube:   'YouTube',
  instagram: 'Instagram',
  tiktok:    'TikTok',
  facebook:  'Facebook',
  unknown:   'Unknown',
};

function formatSpeed(bps: number): string {
  if (bps >= 1024 * 1024) return `${(bps / (1024 * 1024)).toFixed(1)} MB/s`;
  if (bps >= 1024) return `${(bps / 1024).toFixed(0)} KB/s`;
  return `${bps.toFixed(0)} B/s`;
}

export function DownloadCard({ item, onRemove }: DownloadCardProps) {
  const { colors } = useTheme();
  const { active } = useActiveDownload();

  const platform = item.platform ?? 'unknown';
  const platformColor = PLATFORM_COLORS[platform] ?? COLORS.info;
  const platformName = PLATFORM_NAMES[platform] ?? platform;

  // If this card's item is currently active in context, use live data
  const liveMatch = active?.jobId === item.jobId ? active : null;
  const livePhase = liveMatch?.phase;
  const liveProgress = liveMatch?.progress;

  // Effective status: prefer live phase for downloading/paused items
  const effectiveStatus = livePhase ?? item.status;
  const isDownloading = effectiveStatus === 'downloading';
  const isPaused = effectiveStatus === 'paused';
  const isCompleted = effectiveStatus === 'completed';
  const isFailed = effectiveStatus === 'failed';
  const isCancelled = effectiveStatus === 'cancelled';
  const isActive = isDownloading || isPaused;

  // Progress values — prefer live, fall back to persisted
  const bytesWritten = liveProgress?.bytesWritten ?? item.downloadedBytes ?? 0;
  const totalBytes = liveProgress?.totalBytes ?? item.totalBytes ?? 0;
  const pct = totalBytes > 0 ? Math.round((bytesWritten / totalBytes) * 100) : 0;

  const statusColor = isCompleted
    ? COLORS.success
    : isFailed
    ? COLORS.error
    : isCancelled
    ? colors.textMuted
    : isPaused
    ? COLORS.warning
    : COLORS.secondary;

  const statusIcon: React.ComponentProps<typeof Ionicons>['name'] = isCompleted
    ? 'checkmark-circle'
    : isFailed
    ? 'close-circle'
    : isCancelled
    ? 'ban-outline'
    : isPaused
    ? 'pause-circle'
    : 'cloud-download-outline';

  const statusLabel = isCompleted
    ? 'Completed'
    : isFailed
    ? 'Failed'
    : isCancelled
    ? 'Cancelled'
    : isPaused
    ? 'Paused'
    : 'Downloading';

  const handleDelete = () => {
    const hasAsset = !!item.assetId;
    if (hasAsset) {
      Alert.alert(
        'Remove Download',
        'Remove from history only, or also delete the file from your device?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'History only',
            onPress: () => onRemove?.(item.id),
          },
          {
            text: 'History + Device',
            style: 'destructive',
            onPress: async () => {
              try {
                await MediaLibrary.deleteAssetsAsync([item.assetId!]);
              } catch {}
              onRemove?.(item.id);
            },
          },
        ]
      );
    } else {
      Alert.alert(
        'Remove Download',
        'Remove this entry from your history?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: () => onRemove?.(item.id) },
        ]
      );
    }
  };

  return (
    <Card style={styles.card} padding={12}>
      <View style={styles.row}>
        {/* Thumbnail */}
        <View style={styles.thumbWrap}>
          {item.thumbnail ? (
            <Image source={{ uri: item.thumbnail }} style={styles.thumb} resizeMode="cover" />
          ) : (
            <View style={[styles.thumb, styles.thumbPlaceholder, { backgroundColor: colors.inputBackground }]}>
              <Ionicons name="videocam-outline" size={20} color={colors.textMuted} />
            </View>
          )}
          <View style={[styles.platformBadge, { backgroundColor: platformColor }]}>
            <PlatformIcon platform={platform} size={9} color="#fff" />
          </View>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
            {truncate(item.videoTitle, 80)}
          </Text>

          <View style={styles.metaRow}>
            <View style={[styles.platformChip, { backgroundColor: `${platformColor}18` }]}>
              <PlatformIcon platform={platform} size={10} color={platformColor} />
              <Text style={[styles.platformChipText, { color: platformColor }]}>{platformName}</Text>
            </View>
            {item.format ? (
              <Text style={[styles.metaText, { color: colors.textMuted }]}>
                {item.format.toUpperCase()}
              </Text>
            ) : null}
            {item.duration ? (
              <Text style={[styles.metaText, { color: colors.textMuted }]}>
                · {formatDuration(item.duration)}
              </Text>
            ) : null}
            {item.fileSize && isCompleted ? (
              <Text style={[styles.metaText, { color: colors.textMuted }]}>
                · {formatFileSize(item.fileSize)}
              </Text>
            ) : null}
          </View>

          {/* Progress bar for active/paused */}
          {isActive && totalBytes > 0 ? (
            <View style={[styles.progressTrack, { backgroundColor: colors.inputBackground }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: isPaused ? COLORS.warning : COLORS.secondary,
                    width: `${pct}%`,
                  },
                ]}
              />
            </View>
          ) : null}

          {/* Bytes + speed for active */}
          {isActive && bytesWritten > 0 ? (
            <View style={styles.progressInfo}>
              <Text style={[styles.progressText, { color: colors.textMuted }]}>
                {formatFileSize(bytesWritten)}
                {totalBytes > 0 ? ` / ${formatFileSize(totalBytes)}` : ''}
              </Text>
              {totalBytes > 0 ? (
                <Text style={[styles.progressPct, { color: statusColor }]}>{pct}%</Text>
              ) : null}
              {liveProgress && isDownloading && liveProgress.speedBps > 0 ? (
                <Text style={[styles.progressText, { color: colors.textMuted }]}>
                  · {formatSpeed(liveProgress.speedBps)}
                </Text>
              ) : null}
            </View>
          ) : null}

          {/* Status + date footer */}
          <View style={styles.footer}>
            <Ionicons name={statusIcon} size={12} color={statusColor} />
            <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
            <Text style={[styles.dot, { color: colors.textMuted }]}>·</Text>
            <Text style={[styles.dateText, { color: colors.textMuted }]}>
              {formatRelativeDate(item.downloadedAt)}
            </Text>
          </View>

          {/* Pause / Resume buttons for active items */}
          {isActive && liveMatch ? (
            <View style={styles.controlRow}>
              {isDownloading ? (
                <TouchableOpacity
                  onPress={liveMatch.onPause}
                  style={[styles.ctrlBtn, { backgroundColor: `${COLORS.warning}18`, borderColor: `${COLORS.warning}40` }]}
                  hitSlop={4}
                >
                  <Ionicons name="pause" size={12} color={COLORS.warning} />
                  <Text style={[styles.ctrlText, { color: COLORS.warning }]}>Pause</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={liveMatch.onResume}
                  style={[styles.ctrlBtn, { backgroundColor: `${COLORS.secondary}18`, borderColor: `${COLORS.secondary}40` }]}
                  hitSlop={4}
                >
                  <Ionicons name="play" size={12} color={COLORS.secondary} />
                  <Text style={[styles.ctrlText, { color: COLORS.secondary }]}>Resume</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={liveMatch.onCancel}
                style={[styles.ctrlBtn, { backgroundColor: `${COLORS.error}18`, borderColor: `${COLORS.error}40` }]}
                hitSlop={4}
              >
                <Ionicons name="close" size={12} color={COLORS.error} />
                <Text style={[styles.ctrlText, { color: COLORS.error }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {/* Remove button */}
        {onRemove ? (
          <TouchableOpacity
            onPress={handleDelete}
            style={styles.removeBtn}
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 8 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  thumbWrap: { position: 'relative', flexShrink: 0 },
  thumb: { width: 80, height: 56, borderRadius: 10 },
  thumbPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  platformBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  info: { flex: 1, gap: 5 },
  title: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flexWrap: 'wrap' },
  platformChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  platformChipText: { fontSize: 10, fontWeight: '700' },
  metaText: { fontSize: 11 },
  progressTrack: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 2 },
  progressFill: { height: '100%', borderRadius: 2 },
  progressInfo: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  progressText: { fontSize: 10 },
  progressPct: { fontSize: 10, fontWeight: '700' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statusText: { fontSize: 11, fontWeight: '600' },
  dot: { fontSize: 11 },
  dateText: { fontSize: 11 },
  controlRow: { flexDirection: 'row', gap: 6, marginTop: 2 },
  ctrlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  ctrlText: { fontSize: 11, fontWeight: '600' },
  removeBtn: { padding: 4, alignSelf: 'flex-start', marginTop: 2 },
});
