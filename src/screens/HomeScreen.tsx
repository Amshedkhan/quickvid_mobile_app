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
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useVideoInfo } from '../hooks/useVideoInfo';
import { useClipboard } from '../hooks/useClipboard';
import { useHistory } from '../hooks/useHistory';
import { COLORS } from '../constants/colors';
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
    <SafeAreaView style={[styles.safe, { backgroundColor: isDark ? colors.background : '#fff' }]} edges={['top']}>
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
          {/* ── PINK TOP SECTION ──────────────────────────────────── */}
          <View style={[styles.pinkSection, { backgroundColor: isDark ? '#1A0808' : '#FFF0F0' }]}>
            {/* Wave decorations */}
            <View style={styles.waveTopLeft} />
            <View style={styles.waveTopRight} />

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logoRow}>
                <QuickVidLogo size={40} />
                <Text style={styles.headerTitle}>
                  <Text style={[styles.headerTitleBlack, { color: colors.text }]}>Quick</Text>
                  <Text style={styles.headerTitleRed}>Vid</Text>
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.getParent()?.navigate('Settings')}
                hitSlop={8}
                style={[styles.settingsBtn, { backgroundColor: isDark ? colors.card : 'rgba(255,255,255,0.8)' }]}
              >
                <Ionicons name="settings-outline" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            {/* Hero illustration */}
            <HeroCard />
          </View>

          {/* ── WHITE CONTENT SECTION ─────────────────────────────── */}

          {/* Title + Subtitle */}
          <View style={styles.titleSection}>
            <Text style={[styles.titleText, { color: colors.text }]}>All-in-One Downloader</Text>
            <Text style={[styles.subtitleText, { color: colors.textSecondary }]}>Download your videos with ease</Text>
          </View>

          {/* Input pill */}
          <View style={[styles.inputPill, { backgroundColor: colors.card, borderColor: urlError ? COLORS.error : (isDark ? colors.border : '#FFD6D6') }, urlError ? styles.inputPillError : null]}>
            <View style={[styles.linkIconCircle, { backgroundColor: isDark ? colors.inputBackground : '#F5F5F5' }]}>
              <Ionicons name="link-outline" size={18} color={colors.textMuted} />
            </View>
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
                <Ionicons name="close-circle" size={18} color="#9CA3AF" />
              </TouchableOpacity>
            ) : null}
            <View style={[styles.inputDivider, { backgroundColor: colors.border }]} />
            <TouchableOpacity onPress={handlePaste} style={styles.copyBtn} hitSlop={4}>
              <Ionicons name="copy-outline" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          {/* Error text */}
          {urlError ? (
            <Text style={styles.errorText}>{urlError}</Text>
          ) : null}

          {/* Red download button */}
          <TouchableOpacity
            style={[styles.redBtn, loading && styles.redBtnDisabled]}
            onPress={handleGetOptions}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="arrow-down-circle" size={22} color="#fff" />
            )}
            <Text style={styles.redBtnText}>
              {loading ? 'Fetching info...' : 'Get Download Options'}
            </Text>
          </TouchableOpacity>

          {/* Detection indicator */}
          <View style={styles.detectionRow}>
            <Ionicons name="shield-checkmark" size={16} color="#22C55E" />
            <Text style={styles.detectionText}>Automatic link detection</Text>
          </View>

          {/* Recent Activity */}
          {recentDownloads.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Activity</Text>
                <TouchableOpacity
                  onPress={() => navigation.getParent()?.navigate('History')}
                  hitSlop={8}
                >
                  <Text style={styles.seeAll}>See all →</Text>
                </TouchableOpacity>
              </View>
              {recentDownloads.map((item) => (
                <DownloadCard key={item.id} item={item} onRemove={remove} />
              ))}
            </View>
          ) : null}

          {/* Notice */}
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
  content: { paddingBottom: 40 },

  // Pink top section
  pinkSection: {
    paddingBottom: 24,
    overflow: 'hidden',
  },
  waveTopLeft: {
    position: 'absolute',
    top: -60,
    left: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#E53935',
    opacity: 0.15,
  },
  waveTopRight: {
    position: 'absolute',
    top: -40,
    right: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#E53935',
    opacity: 0.2,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  headerTitleBlack: {},
  headerTitleRed: {
    color: '#E53935',
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },

  // Title section
  titleSection: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 8,
    paddingHorizontal: 20,
  },
  titleText: {
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  subtitleText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
  },

  // Input pill
  inputPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    marginHorizontal: 20,
    paddingVertical: 6,
    paddingLeft: 8,
    paddingRight: 4,
    shadowColor: '#E53935',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#FFD6D6',
  },
  inputPillError: {
    borderWidth: 1.5,
  },
  linkIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textInput: {
    flex: 1,
    paddingVertical: 14,
    paddingLeft: 8,
    fontSize: 15,
  },
  inputDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 2,
  },
  copyBtn: {
    padding: 12,
  },

  errorText: {
    fontSize: 12,
    color: COLORS.error,
    marginTop: 4,
    marginHorizontal: 24,
  },

  // Red button
  redBtn: {
    backgroundColor: '#E53935',
    borderRadius: 28,
    marginHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#E53935',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
    marginTop: 12,
  },
  redBtnDisabled: {
    opacity: 0.75,
  },
  redBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  // Detection row
  detectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  detectionText: {
    fontSize: 13,
    color: '#6B7280',
  },

  // Recent Activity
  section: {
    gap: 10,
    paddingHorizontal: 20,
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  seeAll: {
    color: '#E53935',
    fontSize: 13,
    fontWeight: '700',
  },

  // Notice
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 16,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 16 },
});
