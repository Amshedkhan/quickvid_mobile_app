import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { useAppVersion } from '../hooks/useAppConfig';
import { COLORS } from '../constants/colors';

export function AboutScreen() {
  const { colors } = useTheme();
  const { version } = useAppVersion();

  const openUrl = (url: string) => Linking.openURL(url).catch(() => {});

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo + branding */}
        <View style={styles.brandSection}>
          <View style={[styles.logoBox, { backgroundColor: `${COLORS.primary}18` }]}>
            <Text style={[styles.logoIcon, { color: COLORS.primary }]}>▶</Text>
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>QuickVid</Text>
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>Fast Video Downloader</Text>
          <View style={[styles.versionBadge, { backgroundColor: colors.inputBackground }]}>
            <Text style={[styles.versionText, { color: colors.textMuted }]}>
              v{version?.app ?? '1.0.0'}
            </Text>
          </View>
        </View>

        {/* Description */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>About QuickVid</Text>
          <Text style={[styles.cardBody, { color: colors.textSecondary }]}>
            QuickVid is a lightweight video download assistant for Android. Paste a video link,
            choose your preferred quality, and save the video to your device — quickly and easily.
          </Text>
        </View>

        {/* Feature highlights */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Features</Text>
          {[
            { icon: 'flash-outline' as const,         label: 'Fast download processing' },
            { icon: 'options-outline' as const,       label: 'Multiple quality options' },
            { icon: 'phone-portrait-outline' as const, label: 'Saves directly to your device' },
            { icon: 'moon-outline' as const,          label: 'Light and dark themes' },
            { icon: 'time-outline' as const,          label: 'Download history' },
            { icon: 'shield-checkmark-outline' as const, label: 'No ads, no tracking' },
          ].map(({ icon, label }) => (
            <View key={label} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: `${COLORS.primary}15` }]}>
                <Ionicons name={icon} size={15} color={COLORS.primary} />
              </View>
              <Text style={[styles.featureLabel, { color: colors.text }]}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Disclaimer */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Disclaimer</Text>
          <Text style={[styles.cardBody, { color: colors.textSecondary }]}>
            QuickVid is an independent application and is not affiliated with, endorsed by, or
            officially connected to YouTube, Instagram, TikTok, Facebook, Meta, Google, or any
            other platform. All product names and trademarks are the property of their respective
            owners.{'\n\n'}
            Users are solely responsible for ensuring they have the legal right to download any
            content. Only download content you own or have explicit permission to save.
          </Text>
        </View>

        {/* Links */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Links</Text>
          {[
            { icon: 'globe-outline' as const,       label: 'Website',       url: 'https://quickvid.info' },
            { icon: 'document-text-outline' as const, label: 'Privacy Policy', url: 'https://quickvid.info/privacy' },
            { icon: 'shield-checkmark-outline' as const, label: 'Terms of Service', url: 'https://quickvid.info/terms' },
          ].map(({ icon, label, url }) => (
            <TouchableOpacity
              key={label}
              style={styles.linkRow}
              onPress={() => openUrl(url)}
              activeOpacity={0.7}
            >
              <Ionicons name={icon} size={18} color={COLORS.primary} />
              <Text style={[styles.linkLabel, { color: colors.text }]}>{label}</Text>
              <Ionicons name="chevron-forward" size={15} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Build info */}
        <View style={styles.buildInfo}>
          <Text style={[styles.buildText, { color: colors.textMuted }]}>
            App v{version?.app ?? '1.0.0'} · API v{version?.api ?? '—'}
          </Text>
          <Text style={[styles.buildText, { color: colors.textMuted }]}>
            © {new Date().getFullYear()} QuickVid. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 48, gap: 16 },

  brandSection: { alignItems: 'center', paddingVertical: 16, gap: 8 },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoIcon: { fontSize: 36, fontWeight: '900' },
  appName: { fontSize: 26, fontWeight: '800', letterSpacing: 0.3 },
  tagline: { fontSize: 14 },
  versionBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 4,
  },
  versionText: { fontSize: 12, fontWeight: '600' },

  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardBody: { fontSize: 14, lineHeight: 22 },

  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureIcon: {
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureLabel: { fontSize: 14 },

  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 2,
  },
  linkLabel: { flex: 1, fontSize: 14 },

  buildInfo: { alignItems: 'center', gap: 4, paddingTop: 8 },
  buildText: { fontSize: 12 },
});
