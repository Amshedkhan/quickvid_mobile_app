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
    <View style={[styles.container, { backgroundColor: isDark ? colors.background : '#FFFFFF' }]}>
      {/* Background wave decorations (light mode only) */}
      {!isDark && (
        <>
          <View style={styles.waveTL} />
          <View style={styles.waveRight} />
          <View style={styles.waveBR} />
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
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logoRow}>
                <QuickVidLogo size={52} />
                <Text style={styles.wordmark}>
                  <Text style={{ color: isDark ? colors.text : '#0B0B12' }}>Quick</Text>
                  <Text style={{ color: '#E30613' }}>Vid</Text>
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.settingsBtn, { backgroundColor: isDark ? colors.card : '#F1F1F5' }]}
                onPress={() => navigation.getParent()?.navigate('Settings')}
                hitSlop={8}
              >
                <Ionicons name="settings-outline" size={22} color={isDark ? colors.text : '#3D4A6B'} />
              </TouchableOpacity>
            </View>

            {/* Hero illustration */}
            <HeroCard />

            {/* Title + Subtitle */}
            <View style={styles.titleWrap}>
              <Text style={[styles.titleText, { color: isDark ? colors.text : '#0B0B12' }]}>
                All-in-One Downloader
              </Text>
              <Text style={[styles.subtitleText, { color: isDark ? colors.textSecondary : '#3D4A6B' }]}>
                Download your videos with ease
              </Text>
            </View>

            {/* Input pill */}
            <View style={[
              styles.inputPill,
              {
                backgroundColor: isDark ? colors.card : '#FFFFFF',
                borderColor: urlError ? '#EF4444' : (isDark ? colors.border : '#F0E6E8'),
                borderWidth: urlError ? 1.5 : 1,
              },
            ]}>
              <View style={[styles.linkCircle, { backgroundColor: isDark ? colors.inputBackground : '#F1F1F5' }]}>
                <Ionicons name="link-outline" size={20} color={isDark ? colors.textMuted : '#6B7280'} />
              </View>
              <TextInput
                ref={inputRef}
                value={url}
                onChangeText={handleUrlChange}
                onSubmitEditing={handleGetOptions}
                placeholder="Paste video link here..."
                placeholderTextColor={isDark ? colors.textMuted : '#8B8FA8'}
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
                  <Ionicons name="close-circle" size={18} color={isDark ? colors.textMuted : '#8B8FA8'} />
                </TouchableOpacity>
              )}
              <View style={[styles.inputDivider, { backgroundColor: isDark ? colors.border : '#E5E5EC' }]} />
              <TouchableOpacity onPress={handlePaste} style={styles.copyBtn} hitSlop={4}>
                <Ionicons name="copy-outline" size={20} color={isDark ? colors.textMuted : '#6B7280'} />
              </TouchableOpacity>
            </View>

            {urlError ? <Text style={styles.errorText}>{urlError}</Text> : null}

            {/* CTA button */}
            <TouchableOpacity
              style={[styles.ctaBtn, loading && { opacity: 0.75 }]}
              onPress={handleGetOptions}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="download-outline" size={24} color="#fff" />
              )}
              <Text style={styles.ctaBtnText}>
                {loading ? 'Fetching info...' : 'Get Download Options'}
              </Text>
            </TouchableOpacity>

            {/* Detection indicator with side lines */}
            <View style={styles.detectionRow}>
              <View style={[styles.detectionLine, { backgroundColor: '#DCDCE6' }]} />
              <Ionicons name="shield-checkmark" size={18} color="#1FAA3C" />
              <Text style={styles.detectionText}>Automatic link detection</Text>
              <View style={[styles.detectionLine, { backgroundColor: '#DCDCE6' }]} />
            </View>

            {/* Recent Activity */}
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

            {/* Copyright notice */}
            <View style={[styles.notice, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="shield-checkmark-outline" size={13} color={colors.textMuted} />
              <Text style={[styles.noticeText, { color: colors.textMuted }]}>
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

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1 },
  content: { paddingBottom: 24 },

  // Wave decorations
  waveTL: {
    position: 'absolute',
    top: -80,
    left: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#E30613',
    opacity: 0.11,
  },
  waveRight: {
    position: 'absolute',
    top: 80,
    right: -120,
    width: 260,
    height: 380,
    borderRadius: 130,
    backgroundColor: '#FDE1E5',
  },
  waveBR: {
    position: 'absolute',
    bottom: 60,
    right: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#E30613',
    opacity: 0.09,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 4,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  wordmark: { fontSize: 36, fontWeight: '800', letterSpacing: -1 },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },

  // Title
  titleWrap: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
    gap: 6,
  },
  titleText: {
    fontSize: 27,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.6,
  },
  subtitleText: {
    fontSize: 17,
    fontWeight: '500',
    textAlign: 'center',
  },

  // Input pill
  inputPill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderRadius: 28,
    marginHorizontal: 17,
    marginTop: 20,
    paddingRight: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  linkCircle: {
    width: 43,
    height: 43,
    borderRadius: 21.5,
    marginLeft: 6,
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
    height: 32,
    marginHorizontal: 6,
  },
  copyBtn: { padding: 10, flexShrink: 0 },
  errorText: { fontSize: 12, color: '#EF4444', marginTop: 6, marginHorizontal: 20 },

  // CTA button
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E30613',
    marginHorizontal: 17,
    marginTop: 16,
    shadowColor: '#E30613',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  ctaBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 0.1,
  },

  // Detection row
  detectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 17,
  },
  detectionLine: { flex: 1, height: 1 },
  detectionText: { fontSize: 13, color: '#4A5578', fontWeight: '500' },

  // Recent Activity
  recentSection: { marginTop: 20, paddingHorizontal: 17 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 21, fontWeight: '800', letterSpacing: -0.4 },
  seeAllRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seeAllText: { fontSize: 15, fontWeight: '600', color: '#E30613' },

  // Notice
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    marginHorizontal: 17,
    marginTop: 20,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 16 },
});
