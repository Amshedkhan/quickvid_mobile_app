export const COLORS = {
  primary:   '#E30711',  // brand — light/base
  secondary: '#FF4D4F',  // brand — dark variant
  success:   '#1E8E3E',
  warning:   '#B26A00',
  error:     '#EF4444',
  info:      '#3B82F6',

  // Light theme
  light: {
    background:        '#F7F8FA',
    surface:           '#FFFFFF',
    card:              '#FFFFFF',
    text:              '#14161A',
    textSecondary:     '#5F6670',
    textMuted:         '#9BA3AE',
    border:            '#E3E5EA',
    divider:           '#F1F2F5',
    overlay:           'rgba(0,0,0,0.5)',
    tabBar:            '#FFFFFF',
    tabBarBorder:      '#E3E5EA',
    inputBackground:   '#F1F2F5',
    brandContainer:    '#FDE7E8',
    successContainer:  '#D4EDDA',
    warningContainer:  '#FFF3CD',
    skeletonBase:      '#E3E5EA',
    skeletonHighlight: '#F1F2F5',
  },

  // Dark theme
  dark: {
    background:        '#0F1114',
    surface:           '#1A1D21',
    card:              '#1A1D21',
    text:              '#F2F3F5',
    textSecondary:     '#A3A9B2',
    textMuted:         '#6B7280',
    border:            '#33383F',
    divider:           '#24282D',
    overlay:           'rgba(0,0,0,0.7)',
    tabBar:            '#1A1D21',
    tabBarBorder:      '#33383F',
    inputBackground:   '#24282D',
    brandContainer:    '#3A1214',
    successContainer:  '#1A3A25',
    warningContainer:  '#3A2800',
    skeletonBase:      '#33383F',
    skeletonHighlight: '#3D4350',
  },
} as const;

export type ColorScheme = 'light' | 'dark';
