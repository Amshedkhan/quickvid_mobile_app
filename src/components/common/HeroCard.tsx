import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

export function HeroCard() {
  return (
    <View style={styles.hero}>
      {/* Background shapes */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />

      {/* Illustration */}
      <View style={styles.illustrationWrap}>
        {/* Film clapperboard body */}
        <View style={styles.clapBody}>
          {/* Clapper top (striped) */}
          <View style={styles.clapTop}>
            {[0, 1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={[
                  styles.stripe,
                  { backgroundColor: i % 2 === 0 ? '#fff' : '#E53935', marginLeft: i * 14 },
                ]}
              />
            ))}
          </View>
          {/* Clapboard face */}
          <View style={styles.clapFace}>
            {/* Play circle */}
            <View style={styles.playCircle}>
              <Ionicons name="play" size={22} color="#fff" style={{ marginLeft: 3 }} />
            </View>
            {/* Download arrow */}
            <View style={styles.downloadBadge}>
              <Ionicons name="arrow-down" size={12} color="#fff" />
            </View>
          </View>
        </View>

        {/* Floating accent shapes */}
        <View style={styles.shapeYellow} />
        <View style={styles.shapePink} />
        <View style={styles.shapePinkSmall} />
        <View style={styles.shapeWhiteDot} />
      </View>

      {/* Text */}
      <Text style={styles.heroTitle}>All-in-One Downloader</Text>
      <Text style={styles.heroSub}>Download your videos with ease</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#1A0808',
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    overflow: 'hidden',
  },

  // Decorative background blobs
  bgCircle1: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: `${COLORS.primary}30`,
    top: -40,
    right: -40,
  },
  bgCircle2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: `${COLORS.primary}20`,
    bottom: -30,
    left: -20,
  },

  illustrationWrap: {
    width: 160,
    height: 120,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  // Clapperboard
  clapBody: {
    width: 120,
    height: 90,
    borderRadius: 10,
    backgroundColor: '#111',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  clapTop: {
    height: 22,
    backgroundColor: '#222',
    flexDirection: 'row',
    overflow: 'hidden',
    transform: [{ skewX: '-20deg' }],
  },
  stripe: {
    position: 'absolute',
    width: 10,
    height: 30,
    top: -4,
  },
  clapFace: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a1a',
    gap: 4,
  },
  playCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  downloadBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E53935CC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Floating accent shapes
  shapeYellow: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FCD34D',
    top: 10,
    right: 10,
  },
  shapePink: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: '#F472B6',
    bottom: 14,
    left: 8,
    transform: [{ rotate: '45deg' }],
  },
  shapePinkSmall: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F9A8D4',
    top: 20,
    left: 14,
  },
  shapeWhiteDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    bottom: 10,
    right: 18,
  },

  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  heroSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
    marginTop: 4,
  },
});
