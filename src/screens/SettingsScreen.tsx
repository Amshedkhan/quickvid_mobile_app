import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Constants from 'expo-constants';
import { useTheme } from '../hooks/useTheme';
import { COLORS } from '../constants/colors';
import { QuickVidLogo } from '../components/common/QuickVidLogo';
import { SettingsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<SettingsStackParamList, 'SettingsMain'>;

export function SettingsScreen({ navigation }: Props) {
  const { colors, themeMode } = useTheme();

  const openUrl = (url: string) => Linking.openURL(url).catch(() => {});

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const buildNumber = Constants.expoConfig?.android?.versionCode;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.pageTitleRow}>
          <View style={styles.titleAccent} />
          <Text style={[styles.pageTitle, { color: colors.text }]}>Settings</Text>
        </View>

        {/* ── Top branding card ─────────────────────────────────── */}
        <View style={[styles.brandCard, { backgroundColor: colors.card }]}>
          <QuickVidLogo size={56} />
          <Text style={[styles.brandName, { color: colors.text }]}>QuickVid</Text>
          <Text style={[styles.brandVersion, { color: colors.textMuted }]}>
            Version {appVersion}{buildNumber ? ` (${buildNumber})` : ''}
          </Text>
        </View>

        {/* ── Settings rows ─────────────────────────────────────── */}
        <View style={[styles.rowsCard, { backgroundColor: colors.card }]}>
          <SettingRow
            icon="settings-outline"
            label="General Settings"
            subtitle="App preferences & downloads"
            colors={colors}
            onPress={() => navigation.navigate('GeneralSettings')}
          />
          <Divider colors={colors} />
          <SettingRow
            icon="sunny-outline"
            label="Appearance"
            subtitle={`Theme: ${themeMode === 'system' ? 'System' : themeMode === 'dark' ? 'Dark' : 'Light'}`}
            colors={colors}
            onPress={() => navigation.navigate('Appearance')}
          />
          <Divider colors={colors} />
          <SettingRow
            icon="shield-checkmark-outline"
            label="Privacy Policy"
            subtitle="How we handle your data"
            colors={colors}
            onPress={() => navigation.navigate('PrivacyPolicy')}
          />
          <Divider colors={colors} />
          <SettingRow
            icon="document-text-outline"
            label="Terms of Service"
            subtitle="Read our terms and conditions"
            colors={colors}
            onPress={() => navigation.navigate('TermsOfService')}
          />
          <Divider colors={colors} />
          <SettingRow
            icon="information-circle-outline"
            label="About QuickVid"
            subtitle="App information"
            colors={colors}
            onPress={() => navigation.navigate('About')}
          />
        </View>

        {/* ── Rating card ───────────────────────────────────────── */}
        <TouchableOpacity
          style={[styles.ratingCard, { backgroundColor: colors.card }]}
          activeOpacity={0.8}
          onPress={() => {
            Linking.openURL('market://details?id=com.quickvid.app').catch(() =>
              openUrl('https://play.google.com/store/apps/details?id=com.quickvid.app')
            );
          }}
        >
          <Ionicons name="star" size={32} color="#FBBF24" />
          <View style={styles.ratingText}>
            <Text style={[styles.ratingTitle, { color: colors.text }]}>Enjoying QuickVid?</Text>
            <Text style={[styles.ratingSubtitle, { color: colors.textSecondary }]}>Rate us on the store</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* ── Legal notice ──────────────────────────────────────── */}
        <View style={[styles.noticeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
            QuickVid is an independent app. Not affiliated with YouTube, Instagram, TikTok, or Facebook.
            Only download videos you own or have permission to save.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Divider({ colors }: { colors: ReturnType<typeof useTheme>['colors'] }) {
  return <View style={[dividerStyle.line, { backgroundColor: colors.border }]} />;
}

function SettingRow({
  icon,
  label,
  subtitle,
  colors,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  subtitle?: string;
  colors: ReturnType<typeof useTheme>['colors'];
  onPress?: () => void;
}) {
  const content = (
    <View style={rowStyles.row}>
      <View style={[rowStyles.iconCircle, { backgroundColor: colors.brandContainer }]}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <View style={rowStyles.textWrap}>
        <Text style={[rowStyles.label, { color: colors.text }]}>{label}</Text>
        {subtitle ? (
          <Text style={[rowStyles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 100 },
  pageTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  titleAccent: { width: 4, height: 32, borderRadius: 2, backgroundColor: '#E30613' },
  pageTitle: { fontSize: 24, fontWeight: '800' },

  brandCard: {
    borderRadius: 20,
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 24,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  brandName: { fontSize: 20, fontWeight: '800' },
  brandVersion: { fontSize: 13 },

  rowsCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  ratingCard: {
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  ratingText: { flex: 1 },
  ratingTitle: { fontSize: 15, fontWeight: '700' },
  ratingSubtitle: { fontSize: 13, marginTop: 2 },

  noticeCard: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
  },
  noticeText: { fontSize: 12, lineHeight: 18 },
});

const dividerStyle = StyleSheet.create({
  line: { height: 1, marginHorizontal: 16 },
});

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textWrap: { flex: 1 },
  label: { fontSize: 15, fontWeight: '600' },
  subtitle: { fontSize: 12, marginTop: 1 },
});
