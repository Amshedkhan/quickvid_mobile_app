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
    icon: 'logo-youtube',
    color: '#FF0000',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    enabled: true,
    comingSoon: false,
    icon: 'logo-facebook',
    color: '#1877F2',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    enabled: true,
    comingSoon: false,
    icon: 'logo-instagram',
    color: '#E1306C',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    enabled: true,
    comingSoon: false,
    icon: 'music-note',  // MaterialCommunityIcons — use PlatformIcon component to render
    color: '#010101',
  },
];
