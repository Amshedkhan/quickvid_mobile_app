import React from 'react';
import { Ionicons } from '@expo/vector-icons';

type IoniconName = keyof typeof Ionicons.glyphMap;

interface Props {
  platform: string;
  size?: number;
  color?: string;
}

// Official brand logo icons from Ionicons — recognizable and trademark-safe
// for display inside a user's own download history context.
const ICONS: Record<string, IoniconName> = {
  youtube:   'logo-youtube',
  facebook:  'logo-facebook',
  instagram: 'logo-instagram',
  tiktok:    'logo-tiktok',
};

// Brand colors used for the badge background
export const PLATFORM_COLORS: Record<string, string> = {
  youtube:   '#FF0000',
  facebook:  '#1877F2',
  instagram: '#C13584',
  tiktok:    '#010101',
  unknown:   '#555577',
};

export function PlatformIcon({ platform, size = 18, color = '#FFFFFF' }: Props) {
  const name = ICONS[platform] ?? 'globe-outline';
  return <Ionicons name={name} size={size} color={color} />;
}
