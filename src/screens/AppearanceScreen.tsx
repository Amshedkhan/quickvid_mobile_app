import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { ThemeMode } from '../context/ThemeContext';
import { COLORS } from '../constants/colors';

const THEME_OPTIONS: Array<{
  mode: ThemeMode;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { mode: 'system', label: 'System',  subtitle: 'Follow device appearance', icon: 'phone-portrait-outline' },
  { mode: 'light',  label: 'Light',   subtitle: 'Always use light mode',     icon: 'sunny-outline' },
  { mode: 'dark',   label: 'Dark',    subtitle: 'Always use dark mode',      icon: 'moon-outline' },
];

export function AppearanceScreen() {
  const { colors, themeMode, setThemeMode } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.content}>
        <View style={styles.pageTitleRow}>
          <View style={styles.titleAccent} />
          <Text style={[styles.pageTitle, { color: colors.text }]}>Appearance</Text>
        </View>

        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>THEME</Text>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {THEME_OPTIONS.map((opt, idx) => {
            const isSelected = themeMode === opt.mode;
            return (
              <React.Fragment key={opt.mode}>
                {idx > 0 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
                <TouchableOpacity
                  style={styles.row}
                  onPress={() => setThemeMode(opt.mode)}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.iconCircle,
                    { backgroundColor: isSelected ? COLORS.primary : (colors.inputBackground) },
                  ]}>
                    <Ionicons
                      name={opt.icon}
                      size={18}
                      color={isSelected ? '#fff' : colors.textMuted}
                    />
                  </View>
                  <View style={styles.textWrap}>
                    <Text style={[styles.optLabel, { color: colors.text }]}>{opt.label}</Text>
                    <Text style={[styles.optSubtitle, { color: colors.textMuted }]}>{opt.subtitle}</Text>
                  </View>
                  {isSelected ? (
                    <View style={styles.checkCircle}>
                      <Ionicons name="checkmark" size={14} color="#fff" />
                    </View>
                  ) : (
                    <View style={[styles.radioRing, { borderColor: colors.border }]} />
                  )}
                </TouchableOpacity>
              </React.Fragment>
            );
          })}
        </View>

        <View style={[styles.noteCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="information-circle-outline" size={15} color={colors.textMuted} />
          <Text style={[styles.noteText, { color: colors.textMuted }]}>
            System mode automatically follows your device's appearance settings in real time.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 16, gap: 12 },

  pageTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  titleAccent: { width: 4, height: 32, borderRadius: 2, backgroundColor: '#E30613' },
  pageTitle: { fontSize: 24, fontWeight: '800' },

  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginLeft: 4, marginTop: 4 },

  card: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  divider: { height: 1, marginHorizontal: 16 },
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
  optLabel: { fontSize: 15, fontWeight: '600' },
  optSubtitle: { fontSize: 12, marginTop: 1 },

  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioRing: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    flexShrink: 0,
  },

  noteCard: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  noteText: { fontSize: 12, lineHeight: 18, flex: 1 },
});
