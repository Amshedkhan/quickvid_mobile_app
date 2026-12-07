import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { useAppVersion, useAppHealth } from '../hooks/useAppConfig';
import { COLORS } from '../constants/colors';
import { Card } from '../components/common/Card';
import { ThemeMode } from '../context/ThemeContext';

export function SettingsScreen() {
  const { colors, isDark, themeMode, setThemeMode } = useTheme();
  const { version, loading: versionLoading } = useAppVersion();
  const { health, loading: healthLoading, check: checkHealth } = useAppHealth();

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const openUrl = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
  };

  const healthColor =
    health?.status === 'ok' || health?.status === 'healthy'
      ? COLORS.success
      : COLORS.error;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.pageTitle, { color: colors.text }]}>Settings</Text>

        {/* Appearance */}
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
                onPress={() => handleThemeChange(mode)}
              >
                <Text
                  style={[
                    styles.themeOptionText,
                    { color: themeMode === mode ? '#fff' : colors.textSecondary },
                  ]}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* API Status */}
        <SectionHeader title="API Status" colors={colors} />
        <Card style={styles.card}>
          <SettingRow
            icon="server-outline"
            label="Server Status"
            value={
              healthLoading
                ? 'Checking...'
                : health
                ? health.status
                : 'Unknown'
            }
            valueColor={healthLoading ? colors.textMuted : healthColor}
            colors={colors}
            onPress={checkHealth}
          />
          <Divider colors={colors} />
          <SettingRow
            icon="git-branch-outline"
            label="API Version"
            value={versionLoading ? '...' : version?.api ?? 'Unknown'}
            colors={colors}
          />
          <Divider colors={colors} />
          <SettingRow
            icon="phone-portrait-outline"
            label="App Version"
            value={versionLoading ? '...' : version?.app ?? '1.0.0'}
            colors={colors}
          />
        </Card>

        {/* Legal */}
        <SectionHeader title="Legal" colors={colors} />
        <Card style={styles.card}>
          <SettingRow
            icon="document-text-outline"
            label="Privacy Policy"
            colors={colors}
            onPress={() => openUrl('https://quickvid.info/privacy')}
            showChevron
          />
          <Divider colors={colors} />
          <SettingRow
            icon="shield-checkmark-outline"
            label="Terms of Service"
            colors={colors}
            onPress={() => openUrl('https://quickvid.info/terms')}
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

        {/* Legal Disclaimer */}
        <SectionHeader title="Content Usage" colors={colors} />
        <Card style={styles.card} padding={16}>
          <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
            QuickVid is a tool to help you save videos you have the right to download. Only download content you own or have explicit permission to save. Downloading copyrighted content without permission may violate the terms of service of the respective platforms and applicable laws.
          </Text>
        </Card>

        {/* About */}
        <Card style={[styles.card, styles.aboutCard]}>
          <View style={[styles.logoMini, { backgroundColor: `${COLORS.primary}20` }]}>
            <Text style={styles.logoEmoji}>▶</Text>
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>QuickVid</Text>
          <Text style={[styles.appTagline, { color: colors.textSecondary }]}>
            Fast video downloader
          </Text>
          <Text style={[styles.appVersion, { color: colors.textMuted }]}>
            {version?.app ?? '1.0.0'}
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
  themeRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  themeOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  themeOptionText: { fontSize: 13, fontWeight: '600' },
  settingLabel: { fontSize: 15, fontWeight: '600' },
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
  logoEmoji: { fontSize: 28, color: COLORS.primary },
  appName: { fontSize: 20, fontWeight: '800' },
  appTagline: { fontSize: 13 },
  appVersion: { fontSize: 12 },
  disclaimerText: { fontSize: 13, lineHeight: 20 },
});

const sectionStyles = StyleSheet.create({
  header: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', paddingHorizontal: 4, marginTop: 8 },
  divider: { height: 1, marginHorizontal: 16 },
});

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 16, gap: 12 },
  iconBox: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, fontSize: 15 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  value: { fontSize: 13 },
});
