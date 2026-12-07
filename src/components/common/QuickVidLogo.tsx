import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  size?: number;
  borderRadius?: number;
}

export function QuickVidLogo({ size = 52, borderRadius }: Props) {
  const r = borderRadius ?? Math.round(size * 0.27);
  const playSize = Math.round(size * 0.44);
  const arrowSize = Math.round(size * 0.26);

  return (
    <View
      style={[
        styles.box,
        {
          width: size,
          height: size,
          borderRadius: r,
          backgroundColor: '#E30613',
          shadowColor: '#C50010',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        },
      ]}
    >
      <Ionicons name="play" size={playSize} color="#fff" style={styles.play} />
      <View style={styles.arrowWrap}>
        <View style={[styles.line, { width: Math.round(arrowSize * 0.65) }]} />
        <Ionicons
          name="arrow-down"
          size={arrowSize}
          color="#fff"
          style={{ marginTop: -Math.round(size * 0.055) }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  play: { marginLeft: 2 },
  arrowWrap: { alignItems: 'center', marginTop: -4 },
  line: { height: 2, backgroundColor: '#fff', borderRadius: 1, opacity: 0.9 },
});
