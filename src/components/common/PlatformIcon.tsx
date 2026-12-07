import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type IoniconName = keyof typeof Ionicons.glyphMap;
type MaterialName = keyof typeof MaterialCommunityIcons.glyphMap;

interface Props {
  platform: string;
  size: number;
  color: string;
}

const ICONS: Record<string, { lib: 'ionicons' | 'material'; name: string }> = {
  youtube:   { lib: 'ionicons',  name: 'logo-youtube' },
  facebook:  { lib: 'ionicons',  name: 'logo-facebook' },
  instagram: { lib: 'ionicons',  name: 'logo-instagram' },
  tiktok:    { lib: 'material',  name: 'music-note' },
};

export function PlatformIcon({ platform, size, color }: Props) {
  const def = ICONS[platform] ?? { lib: 'ionicons', name: 'globe-outline' };
  if (def.lib === 'material') {
    return <MaterialCommunityIcons name={def.name as MaterialName} size={size} color={color} />;
  }
  return <Ionicons name={def.name as IoniconName} size={size} color={color} />;
}
