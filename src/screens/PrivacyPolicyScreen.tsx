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
    heading: 'Overview',
    body:
      'QuickVid ("we", "our", or "the app") respects your privacy. This policy explains what data the app collects, how it is used, and what choices you have. We do not collect, sell, or share your personal information with third parties.',
  },
  {
    heading: 'Data Stored on Your Device',
    body:
      'QuickVid stores the following data locally on your device only:\n\n• Download history — a list of videos you have attempted to download, including video titles, source URLs, file names, and download status. This list is limited to 200 entries and is never transmitted to any server.\n\n• Theme preference — your chosen light, dark, or system theme setting.\n\nThis data is stored using AsyncStorage, which is an on-device key-value store. It is not backed up to any cloud service unless your device has automatic app-data backup enabled in Android system settings.',
  },
  {
    heading: 'Data Sent to Our Server',
    body:
      'When you request video information or start a download, the app sends the video URL you entered to the QuickVid API server at quickvid.info. This is necessary to process your download request. The server processes the URL to retrieve video metadata and prepare the downloadable file.\n\nWe do not log your IP address for tracking purposes, associate requests with individual users, or retain submitted URLs beyond the time needed to process your request.',
  },
  {
    heading: 'Permissions We Request',
    body:
      'READ_MEDIA_VIDEO / READ_MEDIA_IMAGES (Android 13+) or WRITE_EXTERNAL_STORAGE (older Android): Used solely to save downloaded video files to your device\'s media library when you tap "Save to Device". We do not read, scan, or access any other files on your device.\n\nINTERNET: Required to contact our API server and download video files.',
  },
  {
    heading: 'Analytics and Tracking',
    body:
      'QuickVid does not include any third-party analytics SDKs, advertising SDKs, crash-reporting services, or behavioral tracking tools. No usage data, event data, or device identifiers are sent to any third-party service.',
  },
  {
    heading: 'Children\'s Privacy',
    body:
      'QuickVid is not directed at children under the age of 13 and does not knowingly collect any personal information from children. If you believe a child has provided personal data through the app, please contact us.',
  },
  {
    heading: 'Third-Party Services',
    body:
      'The app communicates exclusively with the QuickVid API (quickvid.info). The videos you download originate from third-party platforms. QuickVid is not affiliated with, endorsed by, or officially connected to YouTube, Instagram, TikTok, Facebook, or any other platform. Access to those platforms is subject to their own privacy policies and terms of service.',
  },
  {
    heading: 'Data Deletion',
    body:
      'All locally stored data (download history, preferences) can be cleared at any time from the History screen (Clear All) or by uninstalling the app. Files saved to your media library must be deleted manually from your device\'s gallery.',
  },
  {
    heading: 'Changes to This Policy',
    body:
      'We may update this privacy policy from time to time. The current version is always available within the app under Settings → Privacy Policy. Continued use of the app after changes constitutes acceptance of the updated policy.',
  },
  {
    heading: 'Contact',
    body:
      'If you have questions about this privacy policy or how your data is handled, please contact us via the website at quickvid.info.',
  },
];

export function PrivacyPolicyScreen() {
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
