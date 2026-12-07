import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useVideoInfo } from '../hooks/useVideoInfo';
import { useClipboard } from '../hooks/useClipboard';
import { useHistory } from '../hooks/useHistory';
import { COLORS } from '../constants/colors';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Toast } from '../components/common/Toast';
import { DownloadCard } from '../components/download/DownloadCard';
import { PlatformTabBar, PlatformId } from '../components/common/PlatformTabBar';
import { PlatformIcon } from '../components/common/PlatformIcon';
import { sanitizeUrl, detectPlatform } from '../utils/urlHelpers';

// ─── Platform configuration ───────────────────────────────────────────────────

interface PlatformConfig {
  id: PlatformId;
  name: string;
  color: string;
  title: string;
  subtitle: string;
  placeholder: string;
  steps: string[];
}

const PLATFORM_CONFIGS: Record<PlatformId, PlatformConfig> = {
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    color: '#FF0000',
    title: 'YouTube Downloader',
    subtitle: 'Videos, Shorts & Playlists',
    placeholder: 'https://youtube.com/watch?v=... or youtu.be/...',
    steps: [
      'Open YouTube and copy the video link',
      'Tap "Paste" or paste the link above',
      'Tap "Get Download Options"',
      'Choose quality and download',
    ],
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    color: '#1877F2',
    title: 'Facebook Downloader',
    subtitle: 'Facebook videos & reels',
    placeholder: 'https://www.facebook.com/video/... or fb.watch/...',
    steps: [
      'Open Facebook and copy the video link',
      'Tap "Paste" or paste the link above',
      'Tap "Get Download Options"',
      'Choose quality and download',
    ],
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    color: '#E1306C',
    title: 'Instagram Downloader',
    subtitle: 'Reels, Posts & Stories',
    placeholder: 'https://www.instagram.com/reel/...',
    steps: [
      'Open Instagram and copy the video link',
      'Tap "Paste" or paste the link above',
      'Tap "Get Download Options"',
      'Choose quality and download',
    ],
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    color: '#010101',
    title: 'TikTok Downloader',
    subtitle: 'TikTok & DouYin Videos',
    placeholder: 'https://www.tiktok.com/@user/video/... or vm.tiktok.com/...',
    steps: [
      'Open TikTok and copy the video link',
      'Tap "Paste" or paste the link above',
      'Tap "Get Download Options"',
      'Choose quality and download',
    ],
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export function HomeScreen({ navigation }: { navigation: any }) {
  const { colors, isDark } = useTheme();
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId>('youtube');
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    type: 'error' | 'info' | 'success' | 'warning';
  }>({ visible: false, message: '', type: 'info' });

  const { fetch: fetchVideoInfo, loading, reset: resetVideoInfo } = useVideoInfo();
  const { getFromClipboard } = useClipboard();
  const { items: history, load: loadHistory, remove } = useHistory();
  const inputRef = useRef<any>(null);

  const config = PLATFORM_CONFIGS[selectedPlatform];

  // TikTok: near-black is invisible in dark mode — use a visible color for labels
  const brandColor = isDark && selectedPlatform === 'tiktok' ? '#E5E7EB' : config.color;
  const activeBg   = isDark && selectedPlatform === 'tiktok' ? '#3A3A3A' : config.color;

  useFocusEffect(
    useCallback(() => { loadHistory(); }, [loadHistory])
  );

  const showToast = (message: string, type: typeof toast.type = 'info') => {
    setToast({ visible: true, message, type });
  };

  // Recent 3 downloads for the currently selected platform
  const recentForPlatform = useMemo(
    () => history.filter((i) => i.platform === selectedPlatform).slice(0, 3),
    [history, selectedPlatform]
  );

  // ── Platform switching (no navigation — just state change) ─────────────────
  const handlePlatformSelect = (platform: PlatformId) => {
    if (platform === selectedPlatform) return;
    setSelectedPlatform(platform);
    setUrl('');
    setUrlError('');
    resetVideoInfo();
  };

  // ── URL input ──────────────────────────────────────────────────────────────
  const handleUrlChange = (text: string) => {
    setUrl(text);
    if (urlError && text) setUrlError('');
  };

  // ── Paste ──────────────────────────────────────────────────────────────────
  const handlePaste = async () => {
    const text = await getFromClipboard();
    if (!text || !text.startsWith('http')) {
      showToast('No URL found in clipboard', 'warning');
      return;
    }

    const detected = detectPlatform(text);

    // Auto-switch platform if clipboard contains a known platform URL
    if (detected !== 'unknown' && detected !== selectedPlatform) {
      setSelectedPlatform(detected as PlatformId);
      setUrl(text);
      setUrlError('');
      showToast(`Switched to ${PLATFORM_CONFIGS[detected as PlatformId]?.name ?? detected} and pasted!`, 'success');
      return;
    }

    setUrl(text);
    if (detected === selectedPlatform) {
      setUrlError('');
      showToast(`${config.name} URL pasted!`, 'success');
    } else {
      setUrlError(`Not a valid ${config.name} URL`);
      showToast(`Please paste a ${config.name} link`, 'warning');
    }
  };

  // ── Download ───────────────────────────────────────────────────────────────
  const handleDownload = async () => {
    const cleanUrl = sanitizeUrl(url);
    if (!cleanUrl) {
      setUrlError('Please enter a URL');
      return;
    }

    const detected = detectPlatform(cleanUrl);
    if (detected !== selectedPlatform) {
      if (detected !== 'unknown') {
        const detectedName = PLATFORM_CONFIGS[detected as PlatformId]?.name ?? detected;
        setUrlError(`That's a ${detectedName} link — tap the ${detectedName} tab above`);
      } else {
        setUrlError(`Not a valid ${config.name} URL`);
      }
      return;
    }
    setUrlError('');

    const { data: videoInfo, error } = await fetchVideoInfo(cleanUrl);
    if (videoInfo) {
      navigation.navigate('VideoPreview', {
        videoInfo,
        url: cleanUrl,
        platform: selectedPlatform,
      });
    } else {
      showToast(error || 'Could not load video info. Check the URL and try again.', 'error');
    }
  };

  const handleViewHistory = () => {
    navigation.getParent()?.navigate('History', { filterPlatform: selectedPlatform });
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={false}
              onRefresh={loadHistory}
              tintColor={config.color}
            />
          }
        >
          {/* ── App header (always QuickVid) ───────────────────────────── */}
          <View style={styles.appHeader}>
            <View style={[styles.logoBox, { backgroundColor: `${COLORS.primary}18` }]}>
              <Text style={[styles.logoIcon, { color: COLORS.primary }]}>▶</Text>
            </View>
            <View style={styles.appHeaderText}>
              <Text style={[styles.appName, { color: colors.text }]}>QuickVid</Text>
              <Text style={[styles.appTagline, { color: colors.textSecondary }]}>
                Fast video downloader · Independent app
              </Text>
            </View>
          </View>

          {/* ── Platform tab switcher ──────────────────────────────────── */}
          <PlatformTabBar
            activePlatform={selectedPlatform}
            onSelect={handlePlatformSelect}
          />

          {/* ── Platform branding ──────────────────────────────────────── */}
          <View style={[styles.platformHeader, { paddingHorizontal: 16 }]}>
            <View style={[styles.platformIconBox, { backgroundColor: `${config.color}18` }]}>
              <PlatformIcon platform={selectedPlatform} size={28} color={config.color} />
            </View>
            <View style={styles.platformHeaderText}>
              <Text style={[styles.platformTitle, { color: colors.text }]}>{config.title}</Text>
              <Text style={[styles.platformSubtitle, { color: colors.textSecondary }]}>
                {config.subtitle}
              </Text>
            </View>
          </View>

          {/* ── URL Input card ─────────────────────────────────────────── */}
          <Card style={styles.inputCard}>
            <Input
              ref={inputRef}
              value={url}
              onChangeText={handleUrlChange}
              placeholder={config.placeholder}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="go"
              onSubmitEditing={handleDownload}
              error={urlError}
              rightElement={
                <View style={styles.inputActions}>
                  {url.length > 0 ? (
                    <TouchableOpacity
                      onPress={() => { setUrl(''); setUrlError(''); inputRef.current?.focus(); }}
                      hitSlop={8}
                      style={styles.clearBtn}
                    >
                      <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                    </TouchableOpacity>
                  ) : null}
                  <TouchableOpacity
                    onPress={handlePaste}
                    hitSlop={8}
                    style={[styles.pasteBtn, { backgroundColor: `${activeBg}18` }]}
                  >
                    <Ionicons name="clipboard-outline" size={18} color={brandColor} />
                    <Text style={[styles.pasteBtnText, { color: brandColor }]}>Paste</Text>
                  </TouchableOpacity>
                </View>
              }
            />
            <Button
              title="Get Download Options"
              onPress={handleDownload}
              loading={loading}
              fullWidth
              size="lg"
              style={styles.downloadBtn}
            />
          </Card>

          {/* ── How to download ────────────────────────────────────────── */}
          <Card style={styles.stepsCard} padding={16}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>How to download</Text>
            {config.steps.map((step, i) => (
              <View key={i} style={styles.step}>
                <View style={[styles.stepNum, { backgroundColor: `${activeBg}18` }]}>
                  <Text style={[styles.stepNumText, { color: brandColor }]}>{i + 1}</Text>
                </View>
                <Text style={[styles.stepText, { color: colors.textSecondary }]}>{step}</Text>
              </View>
            ))}
          </Card>

          {/* ── Recent downloads ───────────────────────────────────────── */}
          <View style={styles.recentSection}>
            <View style={styles.recentHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Recent {config.name} Downloads
              </Text>
              {history.some((i) => i.platform === selectedPlatform) ? (
                <TouchableOpacity onPress={handleViewHistory} hitSlop={8}>
                  <Text style={[styles.viewAllLink, { color: brandColor }]}>View all →</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {recentForPlatform.length > 0 ? (
              recentForPlatform.map((item) => (
                <DownloadCard key={item.id} item={item} onRemove={remove} />
              ))
            ) : (
              <View style={[styles.emptyRecent, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <PlatformIcon platform={selectedPlatform} size={28} color={`${config.color}60`} />
                <Text style={[styles.emptyRecentText, { color: colors.textMuted }]}>
                  Your {config.name} downloads will appear here
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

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
  content: { paddingBottom: 32, gap: 14 },

  // App header
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  logoIcon: { fontSize: 22, fontWeight: '900' },
  appHeaderText: { flex: 1 },
  appName: { fontSize: 20, fontWeight: '800', letterSpacing: 0.3 },
  appTagline: { fontSize: 12, marginTop: 1 },

  // Platform branding row
  platformHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  platformIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  platformHeaderText: { flex: 1 },
  platformTitle: { fontSize: 18, fontWeight: '800', letterSpacing: 0.2 },
  platformSubtitle: { fontSize: 12, marginTop: 2 },

  // Input card
  inputCard: { gap: 12, marginHorizontal: 16 },
  inputActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  clearBtn: { padding: 2 },
  pasteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  pasteBtnText: { fontSize: 13, fontWeight: '600' },
  downloadBtn: { marginTop: 4 },

  // How-to steps
  stepsCard: { gap: 12, marginHorizontal: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumText: { fontSize: 13, fontWeight: '700' },
  stepText: { fontSize: 13, flex: 1, lineHeight: 18 },

  // Recent downloads
  recentSection: { gap: 10, paddingHorizontal: 16 },
  recentHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  viewAllLink: { fontSize: 13, fontWeight: '700' },
  emptyRecent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  emptyRecentText: { fontSize: 13, flex: 1 },
});
