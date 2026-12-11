import { useThemeContext } from '../context/ThemeContext';
import { COLORS } from '../constants/colors';

export function useTheme() {
  const { colorScheme, isDark, themeMode, setThemeMode } = useThemeContext();
  const colors = isDark ? COLORS.dark : COLORS.light;

  return {
    colorScheme,
    isDark,
    themeMode,
    setThemeMode,
    colors,
    primary: isDark ? COLORS.secondary : COLORS.primary,
    secondary: COLORS.secondary,
    success: COLORS.success,
    warning: COLORS.warning,
    error: COLORS.error,
  };
}
