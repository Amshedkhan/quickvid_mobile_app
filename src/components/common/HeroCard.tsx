import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function HeroCard() {
  return (
    <View style={styles.container}>
      {/* Clapperboard illustration */}
      <View style={styles.illustrationWrap}>
        {/* Floating red diamond shapes */}
        <View style={[styles.diamond, styles.diamond1]} />
        <View style={[styles.diamond, styles.diamond2]} />
        <View style={[styles.diamond, styles.diamond3]} />
        <View style={[styles.diamond, styles.diamond4]} />
        <View style={[styles.diamond, styles.diamond5]} />

        {/* Board shadow layer */}
        <View style={styles.boardShadow} />

        {/* Main board body */}
        <View style={styles.boardBody}>
          {/* Clapper strip at top with stripes */}
          <View style={styles.clapperStrip}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <View
                key={i}
                style={[
                  styles.stripe,
                  {
                    backgroundColor: i % 2 === 0 ? '#fff' : '#1A0505',
                    left: i * 22 - 4,
                  },
                ]}
              />
            ))}
          </View>

          {/* Board face */}
          <View style={styles.boardFace}>
            {/* White play circle */}
            <View style={styles.playCircleOuter}>
              <View style={styles.playCircleInner}>
                <Ionicons name="play" size={22} color="#fff" style={{ marginLeft: 3 }} />
              </View>
            </View>
          </View>
        </View>

        {/* Download badge — overlapping bottom-right of board */}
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
    minHeight: 160,
    // NO backgroundColor — transparent so screen background shows through
  },

  illustrationWrap: {
    width: 220,
    height: 160,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Floating red diamond shapes
  diamond: {
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
  },
  diamond1: {
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: '#E53935',
    top: 8,
    right: 16,
    opacity: 0.9,
  },
  diamond2: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: '#FF7070',
    top: 24,
    left: 10,
    opacity: 0.75,
  },
  diamond3: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: '#E53935',
    bottom: 18,
    left: 14,
    opacity: 0.6,
  },
  diamond4: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: '#FFB3B3',
    bottom: 10,
    right: 12,
    opacity: 0.8,
  },
  diamond5: {
    width: 8,
    height: 8,
    borderRadius: 2,
    backgroundColor: '#E53935',
    top: 50,
    right: 6,
    opacity: 0.5,
  },

  // Board shadow
  boardShadow: {
    position: 'absolute',
    width: 174,
    height: 129,
    borderRadius: 14,
    backgroundColor: '#1A0505',
    shadowColor: '#E30613',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
    top: 14,
    left: 22,
  },

  // Main board
  boardBody: {
    width: 170,
    height: 125,
    borderRadius: 12,
    backgroundColor: '#1A0505',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 1,
  },

  // Clapper strip
  clapperStrip: {
    height: 26,
    backgroundColor: '#1A0505',
    overflow: 'hidden',
    transform: [{ skewX: '-18deg' }],
    position: 'relative',
  },
  stripe: {
    position: 'absolute',
    width: 16,
    height: 32,
    top: -4,
  },

  // Board face
  boardFace: {
    flex: 1,
    backgroundColor: '#2A0808',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Play circle
  playCircleOuter: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircleInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E30613',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#E30613',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },

  // Download badge — absolute, overlapping bottom-right corner of board
  downloadBadge: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E30613',
    alignItems: 'center',
    justifyContent: 'center',
    bottom: 2,
    right: 10,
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
