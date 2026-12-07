import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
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
import { Button } from '../components/common/Button';
import { Toast } from '../components/common/Toast';
import { HeroCard } from '../components/common/HeroCard';
import { QuickVidLogo } from '../components/common/QuickVidLogo';
import { DownloadCard } from '../components/download/DownloadCard';
import { sanitizeUrl, detectPlatform } from '../utils/urlHelpers';

export function HomeScreen({ navigation }: { navigation: any }) {
  const { colors, isDark } = useTheme();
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
          {/* ── Header ─────────────────────────────────────────────── */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <QuickVidLogo size={36} />
              <Text style={[styles.headerTitle, { color: colors.text }]}>QuickVid</Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.getParent()?.navigate('Settings')}
              hitSlop={8}
              style={[styles.headerBtn, { backgroundColor: isDark ? colors.card : '#F5F5F5' }]}
            >
              <Ionicons name="settings-outline" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* ── Hero card ──────────────────────────────────────────── */}
          <HeroCard />

          {/* ── URL input card ─────────────────────────────────────── */}
          <View style={[styles.inputCard, { backgroundColor: colors.card, shadowColor: isDark ? 'transparent' : '#00000014' }]}>
            {/* Input row */}
            <View style={[styles.inputRow, { backgroundColor: colors.inputBackground, borderColor: urlError ? COLORS.error : 'transparent', borderWidth: urlError ? 1.5 : 0 }]}>
              <Ionicons name="link-outline" size={18} color={colors.textMuted} />
              <TextInput
                ref={inputRef}
                value={url}
                onChangeText={handleUrlChange}
                onSubmitEditing={handleGetOptions}
                placeholder="Paste video link here..."
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                returnKeyType="go"
                style={[styles.textInput, { color: colors.text }]}
              />
              {url.length > 0 ? (
                <TouchableOpacity
                  onPress={() => { setUrl(''); setUrlError(''); resetVideoInfo(); inputRef.current?.focus(); }}
                  hitSlop={8}
                >
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={handlePaste}
                hitSlop={8}
                style={[styles.pasteChip, { backgroundColor: `${COLORS.primary}18` }]}
              >
                <Ionicons name="clipboard-outline" size={14} color={COLORS.primary} />
                <Text style={[styles.pasteText, { color: COLORS.primary }]}>Paste</Text>
              </TouchableOpacity>
            </View>

            {urlError ? (
              <Text style={styles.errorText}>{urlError}</Text>
            ) : null}

            {/* Download button */}
            <Button
              title="Get Download Options"
              onPress={handleGetOptions}
              loading={loading}
              fullWidth
              size="lg"
              leftIcon="download-outline"
            />

            {/* Detection hint */}
            <View style={styles.hintRow}>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
              <Text style={[styles.hintText, { color: COLORS.success }]}>Automatic link detection</Text>
            </View>
          </View>

          {/* ── Recent Activity ────────────────────────────────────── */}
          {recentDownloads.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Activity</Text>
                <TouchableOpacity
                  onPress={() => navigation.getParent()?.navigate('History')}
                  hitSlop={8}
                >
                  <Text style={[styles.seeAll, { color: COLORS.primary }]}>See all →</Text>
                </TouchableOpacity>
              </View>
              {recentDownloads.map((item) => (
                <DownloadCard key={item.id} item={item} onRemove={remove} />
              ))}
            </View>
          ) : null}

          {/* ── Notice ─────────────────────────────────────────────── */}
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

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingBottom: 40, gap: 16 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerTitle: { fontSize: 22, fontWeight: '800', letterSpacing: 0.2 },
  headerBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  inputCard: {
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 4,
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
  },
  textInput: { flex: 1, fontSize: 14, paddingVertical: 8 },
  pasteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    flexShrink: 0,
  },
  pasteText: { fontSize: 12, fontWeight: '600' },

  errorText: { fontSize: 12, color: COLORS.error, marginTop: -4 },

  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' },
  hintText: { fontSize: 12, fontWeight: '600' },

  section: { gap: 10, paddingHorizontal: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  seeAll: { fontSize: 13, fontWeight: '700' },

  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 16 },
});
