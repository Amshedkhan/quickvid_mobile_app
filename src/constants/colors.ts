export const COLORS = {
  primary: '#E53935',
  secondary: '#FF5252',
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Light theme
  light: {
    background: '#F8F9FA',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    text: '#1A1A2E',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    border: '#E5E7EB',
    divider: '#F3F4F6',
    overlay: 'rgba(0,0,0,0.5)',
    tabBar: '#FFFFFF',
    tabBarBorder: '#E5E7EB',
    inputBackground: '#F9FAFB',
    skeletonBase: '#E5E7EB',
    skeletonHighlight: '#F9FAFB',
  },

  // Dark theme
  dark: {
    background: '#0F0F1A',
    surface: '#1A1A2E',
    card: '#1E1E30',
    text: '#F9FAFB',
    textSecondary: '#D1D5DB',
    textMuted: '#6B7280',
    border: '#2D2D44',
    divider: '#1E1E30',
    overlay: 'rgba(0,0,0,0.7)',
    tabBar: '#1A1A2E',
    tabBarBorder: '#2D2D44',
    inputBackground: '#16162A',
    skeletonBase: '#2D2D44',
    skeletonHighlight: '#3A3A55',
  },
} as const;

export type ColorScheme = 'light' | 'dark';
