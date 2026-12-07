import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { VideoFormat } from '../../services/videoService';
import { FormatCard } from '../download/FormatCard';
import { useTheme } from '../../hooks/useTheme';

interface FormatSelectorProps {
  formats: VideoFormat[];
  selectedFormatId: string;
  onSelect: (format: VideoFormat) => void;
}

export function FormatSelector({ formats, selectedFormatId, onSelect }: FormatSelectorProps) {
  const { colors } = useTheme();

  if (formats.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={[styles.heading, { color: colors.text }]}>Choose Format</Text>
      <ScrollView
        horizontal={false}
        showsVerticalScrollIndicator={false}
        style={styles.list}
        nestedScrollEnabled
      >
        {formats.map((fmt) => (
          <FormatCard
            key={fmt.format_id}
            format={fmt}
            selected={selectedFormatId === fmt.format_id}
            onSelect={onSelect}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  heading: { fontSize: 16, fontWeight: '700' },
  list: { maxHeight: 300 },
});
