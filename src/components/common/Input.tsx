import React, { forwardRef } from 'react';
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { COLORS } from '../../constants/colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  containerStyle?: StyleProp<ViewStyle>;
  rightElement?: React.ReactNode;
  leftElement?: React.ReactNode;
}

export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, hint, containerStyle, rightElement, leftElement, style, ...props }, ref) => {
    const { colors } = useTheme();

    return (
      <View style={[styles.container, containerStyle as ViewStyle]}>
        {label ? (
          <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
        ) : null}
        <View
          style={[
            styles.inputRow,
            {
              backgroundColor: colors.inputBackground,
              borderColor: error ? COLORS.error : colors.border,
            },
          ]}
        >
          {leftElement ? <View style={styles.leftElement}>{leftElement}</View> : null}
          <TextInput
            ref={ref as any}
            style={[
              styles.input,
              { color: colors.text },
              leftElement ? { paddingLeft: 8 } : null,
              rightElement ? { paddingRight: 8 } : null,
              style,
            ]}
            placeholderTextColor={colors.textMuted}
            {...props}
          />
          {rightElement ? <View style={styles.rightElement}>{rightElement}</View> : null}
        </View>
        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : hint ? (
          <Text style={[styles.hintText, { color: colors.textMuted }]}>{hint}</Text>
        ) : null}
      </View>
    );
  }
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', letterSpacing: 0.2 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    minHeight: 50,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
  },
  leftElement: { marginRight: 8 },
  rightElement: { marginLeft: 4 },
  errorText: { fontSize: 12, color: COLORS.error, marginTop: 2 },
  hintText: { fontSize: 12, marginTop: 2 },
});
