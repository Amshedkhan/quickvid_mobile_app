import React, { startTransition, useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useClipboard } from '../hooks/useClipboard';
import { useHistory } from '../hooks/useHistory';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Toast } from '../components/common/Toast';
import { DownloadCard } from '../components/download/DownloadCard';
import { PlatformTabBar, PlatformId } from '../components/common/PlatformTabBar';
import { sanitizeUrl, detectPlatform } from '../utils/urlHelpers';
import { fetchVideoInfoByUrl } from '../services/videoService';

type SocialPlatform = 'instagram' | 'tiktok' | 'facebook';

interface PlatformConfig {
  id: SocialPlatform;
  name: string;
  color: string;
  icon: keyof typeof Ionicons.glyphMap;
  placeholder: string;
  exampleHint: string;
}

const PLATFORM_CONFIG: Record<SocialPlatform, PlatformConfig> = {
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    color: '#E1306C',
    icon: 'logo-instagram',
    placeholder: 'https://www.instagram.com/reel/...',
    exampleHint: 'Paste a Reel, Post, or Story link',
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    color: '#010101',
    icon: 'musical-notes',
    placeholder: 'https://www.tiktok.com/@user/video/...',
    exampleHint: 'Paste a TikTok or vm.tiktok.com link',
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    color: '#1877F2',
    icon: 'logo-facebook',
    placeholder: 'https://www.facebook.com/video/...',
    exampleHint: 'Paste a Facebook video or fb.watch link',
  },
};

interface Props {
  platformId: SocialPlatform;
  navigation: any;
}

export function PlatformDownloadScreen({ platformId, navigation }: Props) {
  const config = PLATFORM_CONFIG[platformId];
  const { colors } = useTheme();
  const { getFromClipboard } = useClipboard();
  const { items: history, load: loadHistory, remove } = useHistory();

  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    type: 'error' | 'info' | 'success' | 'warning';
  }>({ visible: false, message: '', type: 'info' });

  const inputRef = useRef<any>(null);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  useEffect(() => {
    startTransition(() => {
      setUrl('');
      setUrlError('');
    });
    const timer = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, [platformId]);

  const recentForPlatform = useMemo(
    () => history.filter((i) => i.platform === platformId).slice(0, 3),
    [history, platformId]
  );

  const showToast = (message: string, type: typeof toast.type = 'info') => {
    setToast({ visible: true, message, type });
  };

  const validateUrl = (input: string): boolean => {
    if (!input) {
      setUrlError('Please enter a URL');
      return false;
    }
    const platform = detectPlatform(input);
    if (platform !== platformId) {
      setUrlError(
        platform === 'unknown'
          ? `Not a valid ${config.name} URL`
          : `That looks like a ${platform.charAt(0).toUpperCase() + platform.slice(1)} URL — please paste a ${config.name} link`
      );
      return false;
    }
    setUrlError('');
    return true;
  };

  const handleUrlChange = (text: string) => {
    setUrl(text);
    if (urlError && text) setUrlError('');
  };

  const handlePaste = async () => {
    const text = await getFromClipboard();
    if (!text || !text.startsWith('http')) {
      showToast('No URL found in clipboard', 'warning');
      return;
    }
    const platform = detectPlatform(text);
    if (platform !== platformId) {
      setUrl(text);
      setUrlError(
        platform === 'unknown'
          ? `Not a valid ${config.name} URL`
          : `That's a ${platform.charAt(0).toUpperCase() + platform.slice(1)} URL — please paste a ${config.name} link`
      );
      showToast(`Please paste a ${config.name} link`, 'warning');
      return;
    }
    setUrl(text);
    setUrlError('');
    showToast(`${config.name} URL pasted!`, 'success');
  };

  const handleGetInfo = async () => {
    const cleanUrl = sanitizeUrl(url);
    if (!validateUrl(cleanUrl)) return;

    setLoading(true);
    try {
      const videoInfo = await fetchVideoInfoByUrl(cleanUrl);
      navigation.navigate('VideoPreview', {
        videoInfo,
        url: cleanUrl,
        platform: platformId,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not load video info';
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePlatformSelect = (platform: PlatformId) => {
    if (platform === 'youtube') {
      navigation.navigate('Home');
      return;
    }
    if (platform === platformId) return;
    navigation.replace('PlatformDownload', { platformId: platform });
  };

  const handleViewHistory = () => {
    navigation.getParent()?.navigate('History', { filterPlatform: platformId });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={loadHistory} tintColor={config.color} />
          }
        >
          {/* Platform header */}
          <Card style={styles.headerCard} padding={20}>
            <View style={[styles.iconCircle, { backgroundColor: `${config.color}18` }]}>
              <Ionicons name={config.icon} size={36} color={config.color} />
            </View>
            <Text style={[styles.platformName, { color: colors.text }]}>
              {config.name} Downloader
            </Text>
            <Text style={[styles.platformHint, { color: colors.textSecondary }]}>
              {config.exampleHint}
            </Text>
          </Card>

          {/* Platform switcher — all 4 platforms */}
          <PlatformTabBar
            activePlatform={platformId}
            onSelect={handlePlatformSelect}
          />

          {/* URL input */}
          <Card style={styles.inputCard} padding={16}>
            <Input
              ref={inputRef}
              value={url}
              onChangeText={handleUrlChange}
              placeholder={config.placeholder}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="go"
              onSubmitEditing={handleGetInfo}
              error={urlError}
              rightElement={
                <View style={styles.inputActions}>
                  {url.length > 0 ? (
                    <TouchableOpacity
                      onPress={() => { setUrl(''); setUrlError(''); }}
                      hitSlop={8}
                    >
                      <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                    </TouchableOpacity>
                  ) : null}
                  <TouchableOpacity
                    onPress={handlePaste}
                    hitSlop={8}
                    style={[styles.pasteBtn, { backgroundColor: `${config.color}18` }]}
                  >
                    <Ionicons name="clipboard-outline" size={18} color={config.color} />
                    <Text style={[styles.pasteBtnText, { color: config.color }]}>Paste</Text>
                  </TouchableOpacity>
                </View>
              }
            />

            <Button
              title={loading ? 'Loading…' : 'Get Download Options'}
              onPress={handleGetInfo}
              loading={loading}
              fullWidth
              size="lg"
              style={[styles.downloadBtn, { opacity: loading ? 0.8 : 1 }]}
            />
          </Card>

          {/* How to use */}
          <Card style={styles.stepsCard} padding={16}>
            <Text style={[styles.stepsTitle, { color: colors.text }]}>How to download</Text>
            {[
              `Open ${config.name} and copy the video link`,
              `Tap "Paste" above to paste the link`,
              'Tap "Get Download Options"',
              'Choose quality and download',
            ].map((step, i) => (
              <View key={i} style={styles.step}>
                <View style={[styles.stepNum, { backgroundColor: `${config.color}18` }]}>
                  <Text style={[styles.stepNumText, { color: config.color }]}>{i + 1}</Text>
                </View>
                <Text style={[styles.stepText, { color: colors.textSecondary }]}>{step}</Text>
              </View>
            ))}
          </Card>

          {/* Recent downloads for this platform */}
          <View style={styles.recentSection}>
            <View style={styles.recentHeader}>
              <Text style={[styles.stepsTitle, { color: colors.text }]}>
                Recent {config.name} Downloads
              </Text>
              {history.some((i) => i.platform === platformId) ? (
                <TouchableOpacity onPress={handleViewHistory} hitSlop={8}>
                  <Text style={[styles.viewAllLink, { color: config.color }]}>View all →</Text>
                </TouchableOpacity>
              ) : null}
            </View>
            {recentForPlatform.length > 0 ? (
              recentForPlatform.map((item) => (
                <DownloadCard key={item.id} item={item} onRemove={remove} />
              ))
            ) : (
              <View style={[styles.emptyRecent, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name={config.icon} size={28} color={`${config.color}60`} />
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
  headerCard: { alignItems: 'center', gap: 8, marginHorizontal: 16, marginTop: 12 },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  platformName: { fontSize: 22, fontWeight: '800', letterSpacing: 0.3 },
  platformHint: { fontSize: 13, textAlign: 'center' },
  inputCard: { gap: 12, marginHorizontal: 16 },
  inputActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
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
  stepsCard: { gap: 12, marginHorizontal: 16 },
  stepsTitle: { fontSize: 15, fontWeight: '700' },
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
