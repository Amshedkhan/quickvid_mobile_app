import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { useTheme } from '../../hooks/useTheme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  fullWidth?: boolean;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  textStyle,
  fullWidth = false,
}: ButtonProps) {
  const { isDark, colors } = useTheme();

  const containerStyles: StyleProp<ViewStyle>[] = [
    styles.base,
    styles[size],
  ];
  if (fullWidth) containerStyles.push(styles.fullWidth);
  if (variant === 'primary') containerStyles.push({ backgroundColor: COLORS.primary });
  if (variant === 'secondary') containerStyles.push({ backgroundColor: COLORS.secondary });
  if (variant === 'outline') containerStyles.push({ backgroundColor: 'transparent', borderWidth: 1.5, borderColor: COLORS.primary });
  if (variant === 'ghost') containerStyles.push({ backgroundColor: 'transparent' });
  if (variant === 'danger') containerStyles.push({ backgroundColor: COLORS.error });
  if (disabled || loading) containerStyles.push(styles.disabled);
  if (style) containerStyles.push(style);

  const labelStyles: StyleProp<TextStyle>[] = [
    styles.label,
    styles[`${size}Label` as 'smLabel' | 'mdLabel' | 'lgLabel'],
  ];
  if (variant === 'primary') labelStyles.push({ color: '#FFFFFF' });
  if (variant === 'secondary') labelStyles.push({ color: '#FFFFFF' });
  if (variant === 'outline') labelStyles.push({ color: COLORS.primary });
  if (variant === 'ghost') labelStyles.push({ color: isDark ? colors.text : COLORS.primary });
  if (variant === 'danger') labelStyles.push({ color: '#FFFFFF' });
  if (textStyle) labelStyles.push(textStyle);

  return (
    <TouchableOpacity
      style={containerStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? COLORS.primary : '#FFFFFF'}
        />
      ) : (
        <Text style={labelStyles}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: { width: '100%' },
  sm: { paddingHorizontal: 12, paddingVertical: 8, minHeight: 36 },
  md: { paddingHorizontal: 20, paddingVertical: 12, minHeight: 48 },
  lg: { paddingHorizontal: 28, paddingVertical: 16, minHeight: 56 },
  disabled: { opacity: 0.5 },
  label: { fontWeight: '600', letterSpacing: 0.3 },
  smLabel: { fontSize: 13 },
  mdLabel: { fontSize: 15 },
  lgLabel: { fontSize: 17 },
});
