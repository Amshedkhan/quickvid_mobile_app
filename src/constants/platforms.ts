export interface Platform {
  id: string;
  name: string;
  enabled: boolean;
  comingSoon: boolean;
  icon: string;
  color: string;
}

export const PLATFORMS: Platform[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    enabled: true,
    comingSoon: false,
    icon: 'play-circle',
    color: '#FF0000',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    enabled: true,
    comingSoon: false,
    icon: 'globe',
    color: '#1877F2',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    enabled: true,
    comingSoon: false,
    icon: 'camera',
    color: '#E1306C',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    enabled: true,
    comingSoon: false,
    icon: 'musical-notes',
    color: '#010101',
  },
];
