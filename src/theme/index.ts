import { COLORS } from '../constants/colors';

export const lightTheme = {
  roundness: 4,
  colors: {
    primary: COLORS.primary,
    secondary: COLORS.secondary,
    tertiary: COLORS.success,
    error: COLORS.error,
    background: COLORS.light.background,
    surface: COLORS.light.surface,
    surfaceVariant: COLORS.light.inputBackground,
    onBackground: COLORS.light.text,
    onSurface: COLORS.light.text,
    outline: COLORS.light.border,
  },
};

export const darkTheme = {
  roundness: 4,
  colors: {
    primary: COLORS.primary,
    secondary: COLORS.secondary,
    tertiary: COLORS.success,
    error: COLORS.error,
    background: COLORS.dark.background,
    surface: COLORS.dark.surface,
    surfaceVariant: COLORS.dark.inputBackground,
    onBackground: COLORS.dark.text,
    onSurface: COLORS.dark.text,
    outline: COLORS.dark.border,
  },
};
