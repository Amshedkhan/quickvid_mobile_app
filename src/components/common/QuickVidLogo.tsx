import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

interface Props {
  size?: number;
  borderRadius?: number;
}

export function QuickVidLogo({ size = 40, borderRadius }: Props) {
  const r = borderRadius ?? Math.round(size * 0.26);
  const playSize = Math.round(size * 0.42);
  const arrowSize = Math.round(size * 0.26);

  return (
    <View
      style={[
        styles.box,
        {
          width: size,
          height: size,
          borderRadius: r,
          backgroundColor: COLORS.primary,
          shadowColor: COLORS.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.35,
          shadowRadius: 8,
          elevation: 6,
        },
      ]}
    >
      <Ionicons name="play" size={playSize} color="#fff" style={styles.play} />
      <View style={styles.arrowWrap}>
        <View style={[styles.arrowLine, { width: arrowSize * 0.65 }]} />
        <Ionicons name="arrow-down" size={arrowSize} color="#fff" style={styles.arrowIcon} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  play: { marginLeft: 2, marginTop: 2 },
  arrowWrap: { alignItems: 'center', marginTop: -4 },
  arrowLine: { height: 2, backgroundColor: '#fff', borderRadius: 1 },
  arrowIcon: { marginTop: -4 },
});
