import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { VideoFormat } from '../../services/videoService';
import { useTheme } from '../../hooks/useTheme';
import { COLORS } from '../../constants/colors';
import { formatFileSize } from '../../utils/formatters';

interface FormatCardProps {
  format: VideoFormat;
  selected: boolean;
  onSelect: (format: VideoFormat) => void;
}

function isBest(format: VideoFormat) {
  return format.format_id === '__best__';
}

function getFormatIcon(format: VideoFormat): keyof typeof Ionicons.glyphMap {
  if (isBest(format)) return 'star';
  const ext = format.ext ?? '';
  if (ext === 'mp3' || ext === 'm4a' || format.quality === 'mp3') return 'musical-notes-outline';
  return 'videocam-outline';
}

function isVideoOnly(format: VideoFormat): boolean {
  return (
    format.acodec === 'none' ||
    format.format_note?.toLowerCase().includes('dash video') === true ||
    format.format_note?.toLowerCase().includes('video only') === true
  );
}

function isAudioOnly(format: VideoFormat): boolean {
  return (
    format.vcodec === 'none' ||
    format.ext === 'mp3' ||
    format.ext === 'm4a' ||
    format.quality === 'mp3' ||
    format.format_note?.toLowerCase().includes('audio only') === true
  );
}

function getFormatLabel(format: VideoFormat): string {
  if (isBest(format)) return 'Best Quality';
  const ext = (format.ext ?? 'mp4').toUpperCase();
  const res  = format.height ? `${format.height}p` : '';
  const q    = format.quality ?? '';

  if (isAudioOnly(format)) {
    return format.format_note ? `${ext} — ${format.format_note}` : `Audio ${ext}`;
  }
  if (isVideoOnly(format)) {
    return res ? `${ext} ${res} (Video Only)` : `${ext} — DASH Video`;
  }
  if (format.format_note) return `${ext} — ${format.format_note}`;
  if (res && q && q !== res) return `${ext} ${q}`;
  if (res) return `${ext} ${res}`;
  if (q) return `${ext} ${q}`;
  return ext;
}

function getFormatMeta(format: VideoFormat): string | null {
  if (isBest(format)) return 'Video + Audio · Highest available quality';
  const parts: string[] = [];
  if (!isAudioOnly(format) && format.height) parts.push(`${format.height}p`);
  if (format.fps && format.fps > 30) parts.push(`${format.fps}fps`);
  const size = format.filesize ?? format.filesize_approx;
  if (size) parts.push(formatFileSize(size));
  if (isVideoOnly(format)) parts.push('⚠ No audio');
  return parts.length > 0 ? parts.join(' · ') : null;
}

export function FormatCard({ format, selected, onSelect }: FormatCardProps) {
  const { colors, isDark } = useTheme();
  const best = isBest(format);
  const accentColor = best ? '#F59E0B' : COLORS.primary;

  return (
    <TouchableOpacity
      onPress={() => onSelect(format)}
      style={[
        styles.card,
        {
          backgroundColor: selected
            ? isDark ? `${accentColor}25` : `${accentColor}12`
            : colors.card,
          borderColor: selected ? accentColor : colors.border,
          borderWidth: selected ? 2 : 1.5,
        },
      ]}
      activeOpacity={0.75}
    >
      <View style={[styles.iconBox, { backgroundColor: selected ? accentColor : colors.inputBackground }]}>
        <Ionicons
          name={getFormatIcon(format)}
          size={18}
          color={selected ? '#fff' : best ? '#F59E0B' : colors.textSecondary}
        />
      </View>
      <View style={styles.info}>
        <Text style={[styles.label, { color: colors.text, fontWeight: best ? '700' : '600' }]}>
          {getFormatLabel(format)}
        </Text>
        {getFormatMeta(format) ? (
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {getFormatMeta(format)}
          </Text>
        ) : null}
      </View>
      {selected ? (
        <Ionicons name="checkmark-circle" size={22} color={accentColor} />
      ) : (
        <Ionicons name="radio-button-off" size={22} color={colors.border} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 12,
    marginBottom: 8,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  label: { fontSize: 14, lineHeight: 20 },
  meta: { fontSize: 12, marginTop: 2 },
});
