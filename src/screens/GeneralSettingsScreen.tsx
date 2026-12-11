import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../hooks/useTheme';
import { COLORS } from '../constants/colors';
import { SettingsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<SettingsStackParamList, 'GeneralSettings'>;

const QUALITY_KEY = '@quickvid_default_quality';
const WIFI_ONLY_KEY = '@quickvid_wifi_only';

export function GeneralSettingsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const [quality, setQuality] = useState<'best' | 'hd' | 'sd'>('best');
  const [wifiOnly, setWifiOnly] = useState(false);

  React.useEffect(() => {
    AsyncStorage.multiGet([QUALITY_KEY, WIFI_ONLY_KEY]).then(([q, w]) => {
      if (q[1]) setQuality(q[1] as any);
      if (w[1]) setWifiOnly(w[1] === 'true');
    });
  }, []);

  const saveQuality = async (q: 'best' | 'hd' | 'sd') => {
    setQuality(q);
    await AsyncStorage.setItem(QUALITY_KEY, q);
  };

  const saveWifiOnly = async (val: boolean) => {
    setWifiOnly(val);
    await AsyncStorage.setItem(WIFI_ONLY_KEY, String(val));
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'Remove temporary download files from cache? Downloaded videos saved to your gallery will not be affected.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Cache',
          style: 'destructive',
          onPress: async () => {
            try {
              const cacheDir = FileSystem.cacheDirectory;
              if (cacheDir) {
                const files = await FileSystem.readDirectoryAsync(cacheDir);
                let cleared = 0;
                for (const file of files) {
                  if (file.endsWith('.mp4') || file.endsWith('.webm') || file.endsWith('.m4a')) {
                    await FileSystem.deleteAsync(`${cacheDir}${file}`, { idempotent: true });
                    cleared++;
                  }
                }
                Alert.alert('Done', cleared > 0 ? `Cleared ${cleared} temporary file(s).` : 'No cached files found.');
              }
            } catch {
              Alert.alert('Error', 'Could not clear cache.');
            }
          },
        },
      ]
    );
  };

  const qualityOptions: { label: string; value: 'best' | 'hd' | 'sd'; desc: string }[] = [
    { label: 'Best Quality', value: 'best', desc: 'Highest available resolution' },
    { label: 'HD (720p)', value: 'hd', desc: 'Good quality, moderate size' },
    { label: 'SD (480p)', value: 'sd', desc: 'Smaller file size' },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Download Quality */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>DEFAULT DOWNLOAD QUALITY</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {qualityOptions.map((opt, i) => (
            <React.Fragment key={opt.value}>
              {i > 0 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
              <TouchableOpacity
                style={styles.optionRow}
                onPress={() => saveQuality(opt.value)}
                activeOpacity={0.7}
              >
                <View style={styles.optionText}>
                  <Text style={[styles.optionLabel, { color: colors.text }]}>{opt.label}</Text>
                  <Text style={[styles.optionDesc, { color: colors.textMuted }]}>{opt.desc}</Text>
                </View>
                <Ionicons
                  name={quality === opt.value ? 'checkmark-circle' : 'radio-button-off'}
                  size={22}
                  color={quality === opt.value ? COLORS.primary : colors.textMuted}
                />
              </TouchableOpacity>
            </React.Fragment>
          ))}
        </View>

        {/* Network preference */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>NETWORK</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text style={[styles.optionLabel, { color: colors.text }]}>Wi-Fi Only</Text>
              <Text style={[styles.optionDesc, { color: colors.textMuted }]}>Only download over Wi-Fi</Text>
            </View>
            <Switch
              value={wifiOnly}
              onValueChange={saveWifiOnly}
              trackColor={{ false: colors.border, true: COLORS.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Storage */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>STORAGE</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <TouchableOpacity style={styles.optionRow} onPress={handleClearCache} activeOpacity={0.7}>
            <View style={[styles.iconCircle, { backgroundColor: colors.brandContainer }]}>
              <Ionicons name="trash-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.optionText}>
              <Text style={[styles.optionLabel, { color: colors.text }]}>Clear Cache</Text>
              <Text style={[styles.optionDesc, { color: colors.textMuted }]}>Remove temporary download files</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Info notice */}
        <View style={[styles.notice, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="information-circle-outline" size={15} color={colors.textMuted} />
          <Text style={[styles.noticeText, { color: colors.textMuted }]}>
            Quality preference applies to new downloads. Already-started downloads are not affected.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 16, gap: 8, paddingBottom: 60 },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginTop: 12, marginBottom: 4, marginLeft: 4 },
  card: { borderRadius: 16, overflow: 'hidden' },
  divider: { height: 1, marginHorizontal: 16 },
  optionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, gap: 12 },
  optionText: { flex: 1 },
  optionLabel: { fontSize: 15, fontWeight: '600' },
  optionDesc: { fontSize: 12, marginTop: 1 },
  switchRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, gap: 12 },
  switchText: { flex: 1 },
  iconCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  notice: { borderRadius: 10, padding: 12, borderWidth: 1, flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 8 },
  noticeText: { flex: 1, fontSize: 12, lineHeight: 17 },
});
