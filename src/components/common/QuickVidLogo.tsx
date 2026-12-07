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
  const playSize = Math.round(size * 0.44);
  const arrowSize = Math.round(size * 0.28);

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
          shadowOpacity: 0.4,
          shadowRadius: 8,
          elevation: 6,
        },
      ]}
    >
      {/* Inner shadow overlay */}
      <View
        style={[
          styles.innerShadow,
          {
            borderRadius: r,
            shadowColor: '#000',
          },
        ]}
      />
      {/* Play triangle */}
      <Ionicons name="play" size={playSize} color="#fff" style={styles.play} />
      {/* Down arrow line + icon */}
      <View style={[styles.arrowWrap, { marginTop: Math.round(size * -0.06) }]}>
        <View style={[styles.arrowLine, { width: Math.round(arrowSize * 0.6), height: Math.round(size * 0.04) }]} />
        <Ionicons name="arrow-down" size={arrowSize} color="#fff" style={{ marginTop: -Math.round(size * 0.06) }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  innerShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  play: { marginLeft: 2 },
  arrowWrap: { alignItems: 'center' },
  arrowLine: { backgroundColor: '#fff', borderRadius: 1 },
});
