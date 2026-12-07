import React, { useEffect } from 'react';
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
import { useTheme } from '../hooks/useTheme';
import { useAppVersion, useAppHealth } from '../hooks/useAppConfig';
import { COLORS } from '../constants/colors';
import { Card } from '../components/common/Card';
import { ThemeMode } from '../context/ThemeContext';
import { SettingsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<SettingsStackParamList, 'SettingsMain'>;

export function SettingsScreen({ navigation }: Props) {
  const { colors, themeMode, setThemeMode } = useTheme();
  const { version, loading: versionLoading } = useAppVersion();
  const { health, loading: healthLoading, check: checkHealth } = useAppHealth();

  useEffect(() => { checkHealth(); }, [checkHealth]);

  const openUrl = (url: string) => Linking.openURL(url).catch(() => {});

  const healthColor =
    health?.status === 'ok' || health?.status === 'healthy'
      ? COLORS.success
      : COLORS.error;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.pageTitle, { color: colors.text }]}>Settings</Text>

        {/* ── Appearance ───────────────────────────────────────────── */}
        <SectionHeader title="Appearance" colors={colors} />
        <Card style={styles.card}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Theme</Text>
          <View style={styles.themeRow}>
            {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: themeMode === mode ? COLORS.primary : colors.inputBackground,
                    borderColor: themeMode === mode ? COLORS.primary : colors.border,
                  },
                ]}
                onPress={() => setThemeMode(mode)}
              >
                <Ionicons
                  name={mode === 'light' ? 'sunny-outline' : mode === 'dark' ? 'moon-outline' : 'phone-portrait-outline'}
                  size={14}
                  color={themeMode === mode ? '#fff' : colors.textSecondary}
                />
                <Text style={[styles.themeOptionText, { color: themeMode === mode ? '#fff' : colors.textSecondary }]}>
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* ── General ──────────────────────────────────────────────── */}
        <SectionHeader title="General" colors={colors} />
        <Card style={styles.card}>
          <SettingRow
            icon="server-outline"
            label="Server Status"
            value={healthLoading ? 'Checking…' : health ? health.status : 'Unknown'}
            valueColor={healthLoading ? colors.textMuted : healthColor}
            colors={colors}
            onPress={checkHealth}
          />
          <Divider colors={colors} />
          <SettingRow
            icon="git-branch-outline"
            label="API Version"
            value={versionLoading ? '…' : version?.api ?? 'Unknown'}
            colors={colors}
          />
          <Divider colors={colors} />
          <SettingRow
            icon="phone-portrait-outline"
            label="App Version"
            value={versionLoading ? '…' : version?.app ?? '1.0.0'}
            colors={colors}
          />
        </Card>

        {/* ── Download Preferences ─────────────────────────────────── */}
        <SectionHeader title="Download Preferences" colors={colors} />
        <Card style={[styles.card, styles.infoCard]} padding={14}>
          <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} style={{ marginTop: 1 }} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Format and quality are selected per download. QuickVid automatically picks the best
            available quality unless you choose a specific format on the preview screen.
          </Text>
        </Card>

        {/* ── Privacy & Legal ──────────────────────────────────────── */}
        <SectionHeader title="Privacy & Legal" colors={colors} />
        <Card style={styles.card}>
          <SettingRow
            icon="document-text-outline"
            label="Privacy Policy"
            colors={colors}
            onPress={() => navigation.navigate('PrivacyPolicy')}
            showChevron
          />
          <Divider colors={colors} />
          <SettingRow
            icon="shield-checkmark-outline"
            label="Terms of Service"
            colors={colors}
            onPress={() => navigation.navigate('TermsOfService')}
            showChevron
          />
          <Divider colors={colors} />
          <SettingRow
            icon="scale-outline"
            label="Copyright Information"
            colors={colors}
            onPress={() => navigation.navigate('CopyrightInfo')}
            showChevron
          />
        </Card>

        {/* ── About ────────────────────────────────────────────────── */}
        <SectionHeader title="About" colors={colors} />
        <Card style={styles.card}>
          <SettingRow
            icon="information-circle-outline"
            label="About QuickVid"
            colors={colors}
            onPress={() => navigation.navigate('About')}
            showChevron
          />
          <Divider colors={colors} />
          <SettingRow
            icon="globe-outline"
            label="Website"
            colors={colors}
            onPress={() => openUrl('https://quickvid.info')}
            showChevron
          />
        </Card>

        {/* ── Content usage notice ─────────────────────────────────── */}
        <SectionHeader title="Content Usage" colors={colors} />
        <Card style={styles.card} padding={14}>
          <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
            QuickVid is an independent app. It is not affiliated with YouTube, Instagram, TikTok,
            or Facebook.{'\n\n'}
            Only download videos you own or have explicit permission to save. Downloading
            copyrighted content without authorisation may violate applicable laws and platform
            terms of service.
          </Text>
        </Card>

        {/* ── App identity card ────────────────────────────────────── */}
        <Card style={[styles.card, styles.aboutCard]}>
          <View style={[styles.logoMini, { backgroundColor: `${COLORS.primary}20` }]}>
            <Text style={[styles.logoEmoji, { color: COLORS.primary }]}>▶</Text>
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>QuickVid</Text>
          <Text style={[styles.appTagline, { color: colors.textSecondary }]}>Fast Video Downloader</Text>
          <Text style={[styles.appVersion, { color: colors.textMuted }]}>
            v{version?.app ?? '1.0.0'}
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({ title, colors }: { title: string; colors: ReturnType<typeof useTheme>['colors'] }) {
  return (
    <Text style={[sectionStyles.header, { color: colors.textSecondary }]}>{title}</Text>
  );
}

function Divider({ colors }: { colors: ReturnType<typeof useTheme>['colors'] }) {
  return <View style={[sectionStyles.divider, { backgroundColor: colors.divider }]} />;
}

function SettingRow({
  icon,
  label,
  value,
  valueColor,
  colors,
  onPress,
  showChevron = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  valueColor?: string;
  colors: ReturnType<typeof useTheme>['colors'];
  onPress?: () => void;
  showChevron?: boolean;
}) {
  const content = (
    <View style={rowStyles.row}>
      <View style={[rowStyles.iconBox, { backgroundColor: `${COLORS.primary}15` }]}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <Text style={[rowStyles.label, { color: colors.text }]}>{label}</Text>
      <View style={rowStyles.right}>
        {value ? (
          <Text style={[rowStyles.value, { color: valueColor ?? colors.textSecondary }]}>
            {value}
          </Text>
        ) : null}
        {showChevron ? (
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        ) : null}
      </View>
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
  content: { padding: 16, gap: 8, paddingBottom: 40 },
  pageTitle: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  card: { gap: 0 },
  infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  infoText: { flex: 1, fontSize: 13, lineHeight: 20 },
  themeRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  themeOptionText: { fontSize: 12, fontWeight: '600' },
  settingLabel: { fontSize: 15, fontWeight: '600' },
  disclaimerText: { fontSize: 13, lineHeight: 20 },
  aboutCard: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 6,
    marginTop: 8,
  },
  logoMini: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoEmoji: { fontSize: 28 },
  appName: { fontSize: 20, fontWeight: '800' },
  appTagline: { fontSize: 13 },
  appVersion: { fontSize: 12 },
});

const sectionStyles = StyleSheet.create({
  header: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: 4,
    marginTop: 8,
  },
  divider: { height: 1, marginHorizontal: 16 },
});

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    gap: 12,
  },
  iconBox: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, fontSize: 15 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  value: { fontSize: 13 },
});
