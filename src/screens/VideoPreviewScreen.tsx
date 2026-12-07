import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/types';
import { useTheme } from '../hooks/useTheme';
import { VideoInfoCard } from '../components/video/VideoInfoCard';
import { FormatSelector } from '../components/video/FormatSelector';
import { Button } from '../components/common/Button';
import { Toast } from '../components/common/Toast';
import { VideoFormat } from '../services/videoService';
import { prepareDownload, getSocialStreamUrl } from '../services/downloadService';
import { COLORS } from '../constants/colors';

type Props = NativeStackScreenProps<HomeStackParamList, 'VideoPreview'>;

const BEST_FORMAT: VideoFormat = {
  format_id: '__best__',
  quality: 'Best Quality',
  ext: 'mp4',
};

export function VideoPreviewScreen({ navigation, route }: Props) {
  const { videoInfo, url, platform } = route.params;
  const isSocial = platform === 'instagram' || platform === 'tiktok' || platform === 'facebook';
  const { colors } = useTheme();

  // For social platforms, hide video-only DASH streams (no audio = won't play on Android)
  // Keep: Best Quality, merged (audio+video), audio-only
  const allFormats = useMemo<VideoFormat[]>(() => {
    const base = videoInfo.formats.filter((fmt) => {
      if (!isSocial) return true;
      // Drop video-only DASH formats — they produce audio-less files Android can't play
      const isVideoOnly =
        fmt.acodec === 'none' ||
        fmt.format_note?.toLowerCase().includes('dash video') ||
        fmt.format_note?.toLowerCase().includes('video only');
      return !isVideoOnly;
    });
    return [BEST_FORMAT, ...base];
  }, [videoInfo.formats, isSocial]);

  const [selectedFormat, setSelectedFormat] = useState<VideoFormat>(BEST_FORMAT);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'error' | 'info' | 'success' | 'warning' }>({
    visible: false,
    message: '',
    type: 'info',
  });

  const showToast = (message: string, type: 'error' | 'info' | 'success' | 'warning' = 'info') => {
    setToast({ visible: true, message, type });
  };

  const isBestFormat = (f: VideoFormat) => f.format_id === '__best__';

  const handleStartDownload = async () => {
    setLoading(true);
    try {
      if (isSocial) {
        handleSocialDownload(selectedFormat);
        return;
      }
      // YouTube: omit format_id when "Best Quality" so backend picks best
      const fmtId = isBestFormat(selectedFormat) ? undefined : selectedFormat.format_id;
      const fmtQ  = isBestFormat(selectedFormat) ? undefined : selectedFormat.quality;
      const job = await prepareDownload(url, fmtId, fmtQ);
      navigation.navigate('DownloadProgress', {
        jobId: job.job_id,
        videoTitle: videoInfo.title,
        thumbnail: videoInfo.thumbnail,
        platform: platform ?? 'youtube',
        sourceUrl: url,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start download';
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialDownload = (format: VideoFormat) => {
    // Omit format param for Best Quality — backend will pick the highest quality
    const formatParam = !isBestFormat(format) && format.format_id
      ? `&format=${encodeURIComponent(format.format_id)}`
      : '';
    const streamUrl = getSocialStreamUrl(
      platform as 'instagram' | 'tiktok' | 'facebook',
      url
    ) + formatParam;
    const filename = `quickvid_${platform}_${Date.now()}.${format.ext ?? 'mp4'}`;
    navigation.navigate('DownloadProgress', {
      videoTitle: videoInfo.title,
      thumbnail: videoInfo.thumbnail,
      platform: platform ?? 'unknown',
      sourceUrl: url,
      socialStreamUrl: streamUrl,
      socialFileName: filename,
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Video info card */}
        <VideoInfoCard info={videoInfo} />

        {/* Format selector — always shows Best Quality + available formats */}
        <View style={styles.formatSection}>
          <FormatSelector
            formats={allFormats}
            selectedFormatId={selectedFormat.format_id}
            onSelect={setSelectedFormat}
          />
        </View>
      </ScrollView>

      {/* Fixed bottom CTA */}
      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <Text style={[styles.selectedLabel, { color: colors.textSecondary }]}>
          {isBestFormat(selectedFormat)
            ? 'Best Quality (auto-selected)'
            : `Selected: ${selectedFormat.quality ?? selectedFormat.format_note ?? selectedFormat.ext}`}
        </Text>
        <Button
          title="Start Download"
          onPress={handleStartDownload}
          loading={loading}
          fullWidth
          size="lg"
        />
        {/* Content rights notice */}
        <View style={styles.rightsNotice}>
          <Ionicons name="information-circle-outline" size={13} color={colors.textMuted} />
          <Text style={[styles.rightsText, { color: colors.textMuted }]}>
            Only download content you own or have permission to save.
          </Text>
        </View>
      </View>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((p) => ({ ...p, visible: false }))}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 16 },
  formatSection: { gap: 8 },
  noFormats: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: `${COLORS.warning}15`,
  },
  noFormatsText: { fontSize: 14, lineHeight: 20 },
  footer: {
    padding: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    gap: 10,
  },
  selectedLabel: { fontSize: 13, textAlign: 'center' },
  rightsNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  rightsText: { fontSize: 11, textAlign: 'center' },
});
