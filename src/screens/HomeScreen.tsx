import React, { useState, useRef, useCallback } from 'react';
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
import { sanitizeUrl, detectPlatform } from '../utils/urlHelpers';

export function HomeScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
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

  useFocusEffect(useCallback(() => { loadHistory(); }, [loadHistory]));

  const showToast = (message: string, type: typeof toast.type = 'info') =>
    setToast({ visible: true, message, type });

  const recentDownloads = history.slice(0, 5);

  const handleUrlChange = (text: string) => {
    setUrl(text);
    if (urlError && text) setUrlError('');
  };

  const handlePaste = async () => {
    const text = await getFromClipboard();
    if (!text || !text.startsWith('http')) {
      showToast('No link found in clipboard', 'warning');
      return;
    }
    setUrl(text);
    setUrlError('');
    showToast('Link pasted', 'success');
  };

  const handleGetOptions = async () => {
    const cleanUrl = sanitizeUrl(url);
    if (!cleanUrl) {
      setUrlError('Please paste a video link');
      return;
    }
    if (!cleanUrl.startsWith('http')) {
      setUrlError('Please enter a valid URL starting with http');
      return;
    }
    setUrlError('');

    const { data: videoInfo, error } = await fetchVideoInfo(cleanUrl);
    if (videoInfo) {
      const detected = detectPlatform(cleanUrl);
      navigation.navigate('VideoPreview', {
        videoInfo,
        url: cleanUrl,
        platform: detected === 'unknown' ? undefined : detected,
      });
    } else {
      showToast(error || 'Could not load video info. Check the link and try again.', 'error');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={loadHistory} tintColor={COLORS.primary} />
          }
        >
          {/* ── App header ─────────────────────────────────────────── */}
          <View style={styles.appHeader}>
            <View style={[styles.logoBox, { backgroundColor: `${COLORS.primary}18` }]}>
              <Text style={[styles.logoIcon, { color: COLORS.primary }]}>▶</Text>
            </View>
            <View style={styles.appHeaderText}>
              <Text style={[styles.appName, { color: colors.text }]}>QuickVid</Text>
              <Text style={[styles.appTagline, { color: colors.textSecondary }]}>
                All-in-One Video Downloader
              </Text>
            </View>
          </View>

          {/* ── Hero ───────────────────────────────────────────────── */}
          <View style={styles.heroSection}>
            <Text style={[styles.heroTitle, { color: colors.text }]}>Download any video</Text>
            <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
              Paste a link, choose your quality, save to your device.
            </Text>
          </View>

          {/* ── URL input card ─────────────────────────────────────── */}
          <Card style={styles.inputCard}>
            <Input
              ref={inputRef}
              value={url}
              onChangeText={handleUrlChange}
              placeholder="Paste video link here..."
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="go"
              onSubmitEditing={handleGetOptions}
              error={urlError}
              leftElement={
                <Ionicons name="link-outline" size={18} color={colors.textMuted} />
              }
              rightElement={
                <View style={styles.inputActions}>
                  {url.length > 0 ? (
                    <TouchableOpacity
                      onPress={() => {
                        setUrl('');
                        setUrlError('');
                        resetVideoInfo();
                        inputRef.current?.focus();
                      }}
                      hitSlop={8}
                    >
                      <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                    </TouchableOpacity>
                  ) : null}
                  <TouchableOpacity
                    onPress={handlePaste}
                    hitSlop={8}
                    style={[styles.pasteBtn, { backgroundColor: `${COLORS.primary}15` }]}
                  >
                    <Ionicons name="clipboard-outline" size={16} color={COLORS.primary} />
                    <Text style={[styles.pasteBtnText, { color: COLORS.primary }]}>Paste</Text>
                  </TouchableOpacity>
                </View>
              }
            />
            <Button
              title="Get Download Options"
              onPress={handleGetOptions}
              loading={loading}
              fullWidth
              size="lg"
              style={styles.getOptionsBtn}
            />
          </Card>

          {/* ── Recent downloads ───────────────────────────────────── */}
          {recentDownloads.length > 0 ? (
            <View style={styles.recentSection}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Downloads</Text>
                <TouchableOpacity
                  onPress={() => navigation.getParent()?.navigate('History')}
                  hitSlop={8}
                >
                  <Text style={[styles.viewAll, { color: COLORS.primary }]}>View all →</Text>
                </TouchableOpacity>
              </View>
              {recentDownloads.map((item) => (
                <DownloadCard key={item.id} item={item} onRemove={remove} />
              ))}
            </View>
          ) : null}

          {/* ── How it works ───────────────────────────────────────── */}
          <Card style={styles.howCard} padding={16}>
            <View style={styles.howHeader}>
              <View style={[styles.howIconBox, { backgroundColor: `${COLORS.primary}15` }]}>
                <Ionicons name="flash-outline" size={16} color={COLORS.primary} />
              </View>
              <Text style={[styles.howTitle, { color: colors.text }]}>How it works</Text>
            </View>
            {HOW_STEPS.map(({ icon, text }) => (
              <View key={text} style={styles.step}>
                <View style={[styles.stepIcon, { backgroundColor: `${COLORS.primary}10` }]}>
                  <Ionicons name={icon} size={14} color={COLORS.primary} />
                </View>
                <Text style={[styles.stepText, { color: colors.textSecondary }]}>{text}</Text>
              </View>
            ))}
          </Card>

          {/* ── Copyright notice ───────────────────────────────────── */}
          <View style={[styles.notice, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="shield-checkmark-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.noticeText, { color: colors.textMuted }]}>
              Only download content you own or have permission to save. QuickVid is an independent app, not affiliated with any platform.
            </Text>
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

const HOW_STEPS: { icon: React.ComponentProps<typeof Ionicons>['name']; text: string }[] = [
  { icon: 'copy-outline',       text: 'Copy a video link from your browser or app' },
  { icon: 'clipboard-outline',  text: 'Paste the link into the field above' },
  { icon: 'options-outline',    text: 'Choose your preferred quality and format' },
  { icon: 'download-outline',   text: 'Save the video directly to your device' },
];

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingBottom: 40, gap: 16 },

  appHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4,
  },
  logoBox: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  logoIcon: { fontSize: 22, fontWeight: '900' },
  appHeaderText: { flex: 1 },
  appName: { fontSize: 20, fontWeight: '800', letterSpacing: 0.3 },
  appTagline: { fontSize: 12, marginTop: 1 },

  heroSection: { paddingHorizontal: 16, gap: 4 },
  heroTitle: { fontSize: 26, fontWeight: '800', letterSpacing: 0.1 },
  heroSub: { fontSize: 14, lineHeight: 20 },

  inputCard: { gap: 12, marginHorizontal: 16 },
  inputActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pasteBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  pasteBtnText: { fontSize: 13, fontWeight: '600' },
  getOptionsBtn: { marginTop: 2 },

  recentSection: { gap: 10, paddingHorizontal: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  viewAll: { fontSize: 13, fontWeight: '700' },

  howCard: { gap: 10, marginHorizontal: 16 },
  howHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  howIconBox: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  howTitle: { fontSize: 15, fontWeight: '700' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepIcon: { width: 28, height: 28, borderRadius: 7, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  stepText: { fontSize: 13, flex: 1, lineHeight: 18 },

  notice: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    marginHorizontal: 16, padding: 12, borderRadius: 10, borderWidth: 1,
  },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 16 },
});
