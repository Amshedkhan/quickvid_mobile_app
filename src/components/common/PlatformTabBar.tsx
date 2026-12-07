import React, { useRef, useEffect } from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { PlatformIcon } from './PlatformIcon';

export type PlatformId = 'youtube' | 'instagram' | 'tiktok' | 'facebook';

interface PlatformDef {
  id: PlatformId;
  name: string;
  color: string;
  darkInactiveLabelColor?: string;
}

export const PLATFORM_DEFS: PlatformDef[] = [
  { id: 'youtube',   name: 'YouTube',   color: '#FF0000' },
  { id: 'facebook',  name: 'Facebook',  color: '#1877F2' },
  { id: 'instagram', name: 'Instagram', color: '#E1306C' },
  // TikTok uses near-black; in dark mode inactive label needs white
  { id: 'tiktok',    name: 'TikTok',    color: '#010101', darkInactiveLabelColor: '#E5E7EB' },
];

interface Props {
  activePlatform: PlatformId;
  onSelect: (platform: PlatformId) => void;
  style?: object;
}

export function PlatformTabBar({ activePlatform, onSelect, style }: Props) {
  const { colors, isDark } = useTheme();
  const scrollRef = useRef<any>(null);
  const itemXRef = useRef<Record<string, number>>({});

  // Scroll to show the active chip whenever it changes
  useEffect(() => {
    const x = itemXRef.current[activePlatform];
    if (x !== undefined && scrollRef.current) {
      scrollRef.current.scrollTo({ x: Math.max(0, x - 16), animated: false });
    }
  }, [activePlatform]);

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.container, style]}
      keyboardShouldPersistTaps="handled"
    >
      {PLATFORM_DEFS.map((p) => {
        const isActive = p.id === activePlatform;
        // Active: always white text on brand color background
        // Inactive dark mode: TikTok needs light label since #010101 ≈ invisible
        const inactiveColor = isDark && p.darkInactiveLabelColor && !isActive
          ? p.darkInactiveLabelColor
          : p.color;
        // TikTok active bg slightly lighter in dark mode so it's visible
        const activeBg = isDark && p.id === 'tiktok' ? '#3A3A3A' : p.color;

        return (
          <TouchableOpacity
            key={p.id}
            onLayout={(e) => { itemXRef.current[p.id] = e.nativeEvent.layout.x; }}
            onPress={() => onSelect(p.id)}
            style={[
              styles.chip,
              {
                backgroundColor: isActive ? activeBg : colors.card,
                borderColor: isActive ? activeBg : `${inactiveColor}55`,
              },
            ]}
            activeOpacity={isActive ? 1 : 0.72}
            hitSlop={4}
          >
            <PlatformIcon
              platform={p.id}
              size={15}
              color={isActive ? '#fff' : inactiveColor}
            />
            <Text style={[styles.label, { color: isActive ? '#fff' : inactiveColor }]}>
              {p.name}
            </Text>
            {isActive ? (
              <Ionicons name="checkmark" size={12} color="rgba(255,255,255,0.8)" />
            ) : null}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  label: { fontSize: 13, fontWeight: '700' },
});
