import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function HeroCard() {
  return (
    <View style={styles.container}>
      <View style={styles.illustrationWrap}>
        {/* Floating red diamond shapes */}
        <View style={[styles.diamond, styles.diamond1]} />
        <View style={[styles.diamond, styles.diamond2]} />
        <View style={[styles.diamond, styles.diamond3]} />
        <View style={[styles.diamond, styles.diamond4]} />
        <View style={[styles.diamond, styles.diamond5]} />

        {/* Board shadow */}
        <View style={styles.boardShadow} />

        {/* Clapperboard image */}
        <Image
          source={require('../../../assets/Clapperboard.webp')}
          style={styles.clapperImage}
          resizeMode="contain"
        />

        {/* Download badge overlapping bottom-right */}
        <View style={styles.downloadBadge}>
          <Ionicons name="arrow-down" size={18} color="#fff" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    minHeight: 180,
  },

  illustrationWrap: {
    width: 240,
    height: 180,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },

  diamond: {
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
  },
  diamond1: {
    width: 14, height: 14, borderRadius: 3,
    backgroundColor: '#E53935', top: 8, right: 16, opacity: 0.9,
  },
  diamond2: {
    width: 10, height: 10, borderRadius: 2,
    backgroundColor: '#FF7070', top: 24, left: 10, opacity: 0.75,
  },
  diamond3: {
    width: 18, height: 18, borderRadius: 4,
    backgroundColor: '#E53935', bottom: 18, left: 14, opacity: 0.6,
  },
  diamond4: {
    width: 12, height: 12, borderRadius: 3,
    backgroundColor: '#FFB3B3', bottom: 10, right: 12, opacity: 0.8,
  },
  diamond5: {
    width: 8, height: 8, borderRadius: 2,
    backgroundColor: '#E53935', top: 50, right: 6, opacity: 0.5,
  },

  boardShadow: {
    position: 'absolute',
    width: 180,
    height: 140,
    borderRadius: 14,
    backgroundColor: '#1A0505',
    shadowColor: '#E30613',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
    top: 18,
    left: 28,
  },

  clapperImage: {
    width: 180,
    height: 150,
    zIndex: 1,
  },

  downloadBadge: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E30613',
    alignItems: 'center',
    justifyContent: 'center',
    bottom: 6,
    right: 14,
    zIndex: 2,
    shadowColor: '#E30613',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 10,
    borderWidth: 3,
    borderColor: '#fff',
  },
});
