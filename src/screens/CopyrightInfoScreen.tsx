import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { COLORS } from '../constants/colors';

export function CopyrightInfoScreen() {
  const { colors } = useTheme();

  const openUrl = (url: string) => Linking.openURL(url).catch(() => {});

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Non-affiliation banner */}
        <View style={[styles.noticeBanner, { backgroundColor: `${COLORS.primary}12`, borderColor: `${COLORS.primary}30` }]}>
          <Ionicons name="information-circle" size={20} color={COLORS.primary} />
          <Text style={[styles.noticeText, { color: colors.text }]}>
            QuickVid is an independent application. It is{' '}
            <Text style={styles.bold}>not affiliated with, endorsed by, or officially connected</Text>{' '}
            to YouTube, Instagram, TikTok, Facebook, Meta, Google, or any other platform.
          </Text>
        </View>

        <Section
          title="Copyright Law"
          icon="scale-outline"
          colors={colors}
        >
          Video content is protected by copyright law in most countries. The copyright owner holds
          the exclusive right to reproduce, distribute, display, and create derivative works from
          their content.{'\n\n'}
          Downloading a video without the copyright owner&apos;s permission may constitute copyright
          infringement, regardless of whether the content is freely accessible online.
        </Section>

        <Section
          title="When Downloading Is Permitted"
          icon="checkmark-circle-outline"
          colors={colors}
        >
          You may use QuickVid to download content when:{'\n\n'}
          {'• '}You are the original creator of the content.{'\n'}
          {'• '}The content is licensed under Creative Commons or a similar open licence that
          permits downloading.{'\n'}
          {'• '}The original platform provides an official download option for that content.{'\n'}
          {'• '}You have received explicit written permission from the copyright holder.{'\n'}
          {'• '}The content has entered the public domain.
        </Section>

        <Section
          title="When Downloading Is Not Permitted"
          icon="close-circle-outline"
          colors={colors}
        >
          You may not use QuickVid to download:{'\n\n'}
          {'• '}Music videos, films, TV shows, or other commercially licensed content without
          authorization.{'\n'}
          {'• '}Content uploaded by others that does not carry a free-use or open licence.{'\n'}
          {'• '}Content behind a paywall or authentication system.{'\n'}
          {'• '}Content explicitly marked as not available for download by its creator.
        </Section>

        <Section
          title="Platform Terms of Service"
          icon="document-text-outline"
          colors={colors}
        >
          Many video platforms prohibit downloading their content in their terms of service.
          Using QuickVid to download content from such platforms may violate those terms, even
          if the content itself is not copyrighted.{'\n\n'}
          QuickVid does not endorse or encourage violations of third-party terms of service.
          You are solely responsible for reviewing and complying with the terms of any platform
          from which you choose to download content.
        </Section>

        <Section
          title="DMCA / Copyright Complaints"
          icon="mail-outline"
          colors={colors}
        >
          If you believe that content processed through QuickVid infringes your copyright, or
          if you have a copyright-related enquiry, please contact us via the website below.
          We take intellectual property rights seriously and will respond promptly to legitimate
          notices.
        </Section>

        {/* Website link */}
        <TouchableOpacity
          style={[styles.linkButton, { backgroundColor: `${COLORS.primary}15`, borderColor: `${COLORS.primary}30` }]}
          onPress={() => openUrl('https://quickvid.info')}
          activeOpacity={0.75}
        >
          <Ionicons name="globe-outline" size={18} color={COLORS.primary} />
          <Text style={[styles.linkText, { color: COLORS.primary }]}>quickvid.info</Text>
          <Ionicons name="open-outline" size={14} color={COLORS.primary} />
        </TouchableOpacity>

        <View style={[styles.footer, { borderTopColor: colors.divider }]}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            © {new Date().getFullYear()} QuickVid. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({
  title,
  icon,
  children,
  colors,
}: {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={[styles.iconBox, { backgroundColor: `${COLORS.primary}15` }]}>
          <Ionicons name={icon} size={16} color={COLORS.primary} />
        </View>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      </View>
      <Text style={[styles.sectionBody, { color: colors.textSecondary }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 48, gap: 20 },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 20 },
  bold: { fontWeight: '700' },
  section: { gap: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', flex: 1 },
  sectionBody: { fontSize: 14, lineHeight: 22 },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  linkText: { fontSize: 15, fontWeight: '700' },
  footer: { borderTopWidth: 1, paddingTop: 16, marginTop: 4 },
  footerText: { fontSize: 12, textAlign: 'center' },
});
