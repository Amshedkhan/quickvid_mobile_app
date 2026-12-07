import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { COLORS } from '../constants/colors';

interface Section {
  heading: string;
  body: string;
}

const SECTIONS: Section[] = [
  {
    heading: 'Acceptance of Terms',
    body:
      'By downloading, installing, or using QuickVid, you agree to these Terms of Service. If you do not agree, do not use the app. These terms apply to all users of the application.',
  },
  {
    heading: 'Description of Service',
    body:
      'QuickVid is a video download assistant that allows you to save videos from supported platforms to your device. The app communicates with the QuickVid API (quickvid.info) to process download requests. QuickVid is an independent application and is not affiliated with, endorsed by, or officially connected to any third-party platform.',
  },
  {
    heading: 'Your Responsibility — Copyright and Content Rights',
    body:
      'You are solely responsible for ensuring that you have the legal right to download any content you access through QuickVid. You must only download:\n\n• Content you created yourself.\n• Content explicitly licensed for free download (e.g., Creative Commons).\n• Content for which you have received explicit written permission from the copyright holder.\n• Content in the public domain.\n\nDownloading copyrighted content without authorization may violate applicable copyright laws (including but not limited to the Digital Millennium Copyright Act in the United States and equivalent laws in other jurisdictions) and the terms of service of the platform from which the content originates.\n\nQuickVid does not facilitate, encourage, or condone the unauthorized downloading of copyrighted material.',
  },
  {
    heading: 'Prohibited Uses',
    body:
      'You may not use QuickVid to:\n\n• Download content that infringes the intellectual property rights of any third party.\n• Circumvent DRM (Digital Rights Management) systems, authentication, or access restrictions.\n• Distribute, resell, or publicly broadcast downloaded content without authorization.\n• Attempt to overload, attack, or disrupt the QuickVid API or any third-party service.\n• Use the app for any unlawful purpose.',
  },
  {
    heading: 'Third-Party Platforms',
    body:
      'QuickVid does not control, endorse, or take responsibility for the content on third-party platforms or for the terms of service of those platforms. Using QuickVid to download content from a platform may violate that platform\'s terms of service. You accept all risk and responsibility associated with such use.',
  },
  {
    heading: 'Disclaimer of Warranties',
    body:
      'QuickVid is provided "as is" and "as available" without warranties of any kind, either express or implied. We do not warrant that the app will be error-free, uninterrupted, or that download links from third-party platforms will remain valid. We reserve the right to modify or discontinue the service at any time without notice.',
  },
  {
    heading: 'Limitation of Liability',
    body:
      'To the maximum extent permitted by applicable law, QuickVid and its developers shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of or inability to use the application, including loss of data or copyright infringement claims arising from your use of downloaded content.',
  },
  {
    heading: 'Modifications to These Terms',
    body:
      'We may revise these Terms of Service at any time. The current version is always accessible within the app under Settings → Terms of Service. Continued use of the app after any changes constitutes your acceptance of the new terms.',
  },
  {
    heading: 'Contact',
    body:
      'For questions about these terms, please contact us via the website at quickvid.info.',
  },
];

export function TermsOfServiceScreen() {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.lastUpdated, { color: colors.textMuted }]}>
          Last updated: December 2024
        </Text>

        {SECTIONS.map((s) => (
          <View key={s.heading} style={styles.section}>
            <Text style={[styles.heading, { color: COLORS.primary }]}>{s.heading}</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>{s.body}</Text>
          </View>
        ))}

        <View style={[styles.footer, { borderTopColor: colors.divider }]}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            © {new Date().getFullYear()} QuickVid. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 48, gap: 20 },
  lastUpdated: { fontSize: 12, marginBottom: 4 },
  section: { gap: 6 },
  heading: { fontSize: 15, fontWeight: '700' },
  body: { fontSize: 14, lineHeight: 22 },
  footer: { borderTopWidth: 1, paddingTop: 16, marginTop: 8 },
  footerText: { fontSize: 12, textAlign: 'center' },
});
