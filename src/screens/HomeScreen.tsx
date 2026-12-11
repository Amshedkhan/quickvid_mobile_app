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
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useVideoInfo } from '../hooks/useVideoInfo';
import { useClipboard } from '../hooks/useClipboard';
import { useHistory } from '../hooks/useHistory';
import { Toast } from '../components/common/Toast';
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

  const bg = isDark ? colors.background : '#FFFFFF';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>

      {/* ── Background wave decorations ── */}
      {!isDark && (
        <>
          {/* Top-right large sweeping wave */}
          <View style={styles.waveTopOuter} />
          <View style={styles.waveTopInner} />
          <View style={styles.waveTopAccent} />
          {/* Bottom-right wave */}
          <View style={styles.waveBotOuter} />
          <View style={styles.waveBotInner} />
        </>
      )}

      <SafeAreaView style={styles.safe} edges={['top']}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={<RefreshControl refreshing={false} onRefresh={loadHistory} tintColor="#E30613" />}
          >

            {/* ── Header ── */}
            <View style={styles.header}>
              <View style={styles.logoRow}>
                <QuickVidLogo size={54} />
                <Text style={styles.wordmark}>
                  <Text style={{ color: isDark ? colors.text : '#0B0B12' }}>Quick</Text>
                  <Text style={{ color: '#E30613' }}>Vid</Text>
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.settingsBtn,
                  { backgroundColor: isDark ? colors.card : 'rgba(255,255,255,0.9)', borderColor: isDark ? colors.border : '#E8E8F0' },
                ]}
                onPress={() => navigation.getParent()?.navigate('Settings')}
                hitSlop={8}
              >
                <Ionicons name="settings-outline" size={22} color={isDark ? colors.text : '#3D4A6B'} />
              </TouchableOpacity>
            </View>

            {/* ── Hero: Clapperboard image ── */}
            <View style={styles.heroWrap}>
              {/* Floating diamond confetti */}
              <View style={[styles.diamond, styles.d1]} />
              <View style={[styles.diamond, styles.d2]} />
              <View style={[styles.diamond, styles.d3]} />
              <View style={[styles.diamond, styles.d4]} />
              <View style={[styles.diamond, styles.d5]} />
              <View style={[styles.diamond, styles.d6]} />

              {/* Shadow layer behind the clapperboard */}
              <View style={styles.clapShadow} />

              {/* Clapperboard PNG */}
              <Image
                source={require('../../assets/Clapperboard.webp')}
                style={styles.clapImg}
                resizeMode="contain"
              />

              {/* Red download badge */}
              <View style={styles.downloadBadge}>
                <Ionicons name="arrow-down" size={20} color="#fff" />
              </View>
            </View>

            {/* ── Title + Subtitle ── */}
            <View style={styles.titleWrap}>
              <Text style={[styles.titleText, { color: isDark ? colors.text : '#0B0B12' }]}>
                All-in-One Downloader
              </Text>
              <Text style={[styles.subtitleText, { color: isDark ? colors.textSecondary : '#6B7A99' }]}>
                Download your videos with ease
              </Text>
            </View>

            {/* ── Input pill ── */}
            <View
              style={[
                styles.inputPill,
                {
                  backgroundColor: isDark ? colors.card : '#FFFFFF',
                  borderColor: urlError ? '#EF4444' : (isDark ? colors.border : '#EDE8F0'),
                  borderWidth: urlError ? 1.5 : 1,
                },
              ]}
            >
              <View style={[styles.linkCircle, { backgroundColor: isDark ? colors.inputBackground : '#F3F3F8' }]}>
                <Ionicons name="link-outline" size={20} color={isDark ? colors.textMuted : '#6B7280'} />
              </View>
              <TextInput
                ref={inputRef}
                value={url}
                onChangeText={handleUrlChange}
                onSubmitEditing={handleGetOptions}
                placeholder="Paste video link here..."
                placeholderTextColor={isDark ? colors.textMuted : '#A0A5BC'}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                returnKeyType="go"
                style={[styles.textInput, { color: isDark ? colors.text : '#0B0B12' }]}
              />
              {url.length > 0 && (
                <TouchableOpacity
                  onPress={() => { setUrl(''); setUrlError(''); resetVideoInfo(); inputRef.current?.focus(); }}
                  hitSlop={8}
                >
                  <Ionicons name="close-circle" size={18} color={isDark ? colors.textMuted : '#A0A5BC'} />
                </TouchableOpacity>
              )}
              <View style={[styles.inputDivider, { backgroundColor: isDark ? colors.border : '#E0DAEC' }]} />
              <TouchableOpacity
                onPress={handlePaste}
                style={styles.copyBtn}
                hitSlop={4}
                accessibilityLabel="Paste video link"
                accessibilityRole="button"
              >
                <Ionicons name="copy-outline" size={20} color={isDark ? colors.textMuted : '#6B7280'} />
              </TouchableOpacity>
            </View>

            {urlError ? <Text style={styles.errorText}>{urlError}</Text> : null}

            {/* ── CTA button ── */}
            <TouchableOpacity
              style={[styles.ctaBtn, loading && { opacity: 0.75 }]}
              onPress={handleGetOptions}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="download-outline" size={22} color="#fff" />
              )}
              <Text style={styles.ctaBtnText}>
                {loading ? 'Fetching info...' : 'Get Download Options'}
              </Text>
            </TouchableOpacity>

            {/* ── Detection indicator ── */}
            <View style={styles.detectionRow}>
              <View style={[styles.detectionLine, { backgroundColor: isDark ? colors.border : '#DCDCE6' }]} />
              <Ionicons name="shield-checkmark" size={16} color="#1FAA3C" />
              <Text style={[styles.detectionText, { color: isDark ? colors.textSecondary : '#4A5578' }]}>
                Automatic link detection
              </Text>
              <View style={[styles.detectionLine, { backgroundColor: isDark ? colors.border : '#DCDCE6' }]} />
            </View>

            {/* ── Recent Activity ── */}
            {recentDownloads.length > 0 && (
              <View style={styles.recentSection}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: isDark ? colors.text : '#0B0B12' }]}>
                    Recent Activity
                  </Text>
                  <TouchableOpacity
                    onPress={() => navigation.getParent()?.navigate('History')}
                    hitSlop={8}
                    style={styles.seeAllRow}
                  >
                    <Text style={styles.seeAllText}>See all</Text>
                    <Ionicons name="arrow-forward" size={15} color="#E30613" />
                  </TouchableOpacity>
                </View>
                {recentDownloads.map((item) => (
                  <DownloadCard key={item.id} item={item} onRemove={remove} />
                ))}
              </View>
            )}

            {/* ── Legal notice ── */}
            <View style={[styles.notice, { backgroundColor: isDark ? colors.card : '#FDF5F5', borderColor: isDark ? colors.border : '#F5DEDE' }]}>
              <Ionicons name="shield-checkmark-outline" size={13} color={isDark ? colors.textMuted : '#E30613'} />
              <Text style={[styles.noticeText, { color: isDark ? colors.textMuted : '#7A5055' }]}>
                Only download content you own or have permission to save. QuickVid is not affiliated with any platform.
              </Text>
            </View>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((p) => ({ ...p, visible: false }))}
      />
    </View>
  );
}

const WAVE_RED = '#E30613';

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1 },
  content: { paddingBottom: 24 },

  // ── Background waves ──────────────────────────────────────────────────────
  // Top-right big sweeping blob (behind header + hero)
  waveTopOuter: {
    position: 'absolute',
    top: -180,
    right: -180,
    width: 440,
    height: 440,
    borderRadius: 220,
    backgroundColor: WAVE_RED,
    opacity: 0.12,
  },
  waveTopInner: {
    position: 'absolute',
    top: -100,
    right: -120,
    width: 360,
    height: 400,
    borderRadius: 180,
    backgroundColor: WAVE_RED,
    opacity: 0.18,
  },
  waveTopAccent: {
    position: 'absolute',
    top: -30,
    right: -80,
    width: 240,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#FDE1E5',
    opacity: 0.9,
  },
  // Bottom-right wave
  waveBotOuter: {
    position: 'absolute',
    bottom: -120,
    right: -140,
    width: 360,
    height: 300,
    borderRadius: 180,
    backgroundColor: WAVE_RED,
    opacity: 0.13,
  },
  waveBotInner: {
    position: 'absolute',
    bottom: -60,
    right: -80,
    width: 260,
    height: 220,
    borderRadius: 130,
    backgroundColor: '#FDE1E5',
    opacity: 0.85,
  },

  // ── Header ───────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 4,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  wordmark: { fontSize: 34, fontWeight: '800', letterSpacing: -0.5 },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },

  // ── Hero ─────────────────────────────────────────────────────────────────
  heroWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    height: 200,
    position: 'relative',
    overflow: 'hidden',
  },

  // Diamond confetti
  diamond: {
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
  },
  d1: { width: 14, height: 14, borderRadius: 3, backgroundColor: '#E53935', top: 10, right: 55, opacity: 0.9 },
  d2: { width: 10, height: 10, borderRadius: 2, backgroundColor: '#FF7070', top: 32, left: 48, opacity: 0.75 },
  d3: { width: 18, height: 18, borderRadius: 4, backgroundColor: '#E53935', bottom: 20, left: 50, opacity: 0.65 },
  d4: { width: 11, height: 11, borderRadius: 3, backgroundColor: '#FFB3B3', bottom: 18, right: 46, opacity: 0.85 },
  d5: { width: 8, height: 8, borderRadius: 2, backgroundColor: '#E53935', top: 55, right: 36, opacity: 0.5 },
  d6: { width: 9, height: 9, borderRadius: 2, backgroundColor: '#FF8080', top: 20, left: 70, opacity: 0.6 },

  clapShadow: {
    position: 'absolute',
    width: 200,
    height: 150,
    borderRadius: 16,
    backgroundColor: '#220000',
    shadowColor: '#E30613',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 14,
    top: 32,
    alignSelf: 'center',
  },
  clapImg: {
    width: 220,
    height: 170,
    zIndex: 1,
    maxWidth: '90%',
  },
  downloadBadge: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E30613',
    alignItems: 'center',
    justifyContent: 'center',
    bottom: 10,
    right: 70,
    zIndex: 2,
    shadowColor: '#E30613',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 12,
    borderWidth: 3,
    borderColor: '#fff',
  },

  // ── Title + Subtitle ──────────────────────────────────────────────────────
  titleWrap: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 4,
    gap: 6,
  },
  titleText: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitleText: {
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },

  // ── Input pill ────────────────────────────────────────────────────────────
  inputPill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 58,
    borderRadius: 29,
    marginHorizontal: 20,
    marginTop: 20,
    paddingRight: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  linkCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginLeft: 7,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textInput: {
    flex: 1,
    paddingLeft: 10,
    paddingVertical: 0,
    fontSize: 15,
    height: '100%',
  },
  inputDivider: {
    width: 1,
    height: 30,
    marginHorizontal: 8,
  },
  copyBtn: { padding: 10, flexShrink: 0 },
  errorText: { fontSize: 12, color: '#EF4444', marginTop: 6, marginHorizontal: 22 },

  // ── CTA button ────────────────────────────────────────────────────────────
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#E30613',
    marginHorizontal: 20,
    marginTop: 14,
    shadowColor: '#E30613',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
  },
  ctaBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.1,
  },

  // ── Detection row ─────────────────────────────────────────────────────────
  detectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 20,
  },
  detectionLine: { flex: 1, height: 1 },
  detectionText: { fontSize: 13, fontWeight: '500' },

  // ── Recent Activity ───────────────────────────────────────────────────────
  recentSection: { marginTop: 22, paddingHorizontal: 20 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
  seeAllRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seeAllText: { fontSize: 14, fontWeight: '600', color: '#E30613' },

  // ── Notice ────────────────────────────────────────────────────────────────
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    marginHorizontal: 20,
    marginTop: 20,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 16 },
});
