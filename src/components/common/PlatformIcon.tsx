import React from 'react';
import { Ionicons } from '@expo/vector-icons';

type IoniconName = keyof typeof Ionicons.glyphMap;

interface Props {
  platform: string;
  size: number;
  color: string;
}

// Generic, non-trademarked icons — no third-party logos used.
// YouTube=video-play, Facebook=social-globe, Instagram=camera, TikTok=music-notes
const ICONS: Record<string, IoniconName> = {
  youtube:   'play-circle',
  facebook:  'globe',
  instagram: 'camera',
  tiktok:    'musical-notes',
};

export function PlatformIcon({ platform, size, color }: Props) {
  const name = ICONS[platform] ?? 'globe-outline';
  return <Ionicons name={name} size={size} color={color} />;
}
