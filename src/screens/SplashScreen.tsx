import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { QuickVidLogo } from '../components/common/QuickVidLogo';
import { fetchAppHealth } from '../services/appConfigService';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  const [logoScale] = useState(() => new Animated.Value(0.4));
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [textOpacity] = useState(() => new Animated.Value(0));
  const [taglineOpacity] = useState(() => new Animated.Value(0));
  const [spinnerRotation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    // Spinner spins continuously
    Animated.loop(
      Animated.timing(spinnerRotation, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Logo pops in then text fades
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 5,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(textOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.timing(taglineOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();

    fetchAppHealth().catch(() => {});

    const timer = setTimeout(() => navigation.replace('MainTabs'), 2800);
    return () => clearTimeout(timer);
  }, [navigation, logoScale, logoOpacity, textOpacity, taglineOpacity, spinnerRotation]);

  const spin = spinnerRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Background layers to simulate dark-red radial gradient */}
      <View style={styles.bgBase} />
      <View style={styles.bgGlow} />

      {/* Bottom-right red wave swoosh */}
      <View style={styles.swooshBR} />
      <View style={styles.swooshBR2} />

      {/* Top-left subtle wave */}
      <View style={styles.swooshTL} />

      {/* Logo */}
      <Animated.View
        style={[
          styles.logoWrap,
          { opacity: logoOpacity, transform: [{ scale: logoScale }] },
        ]}
      >
        <QuickVidLogo size={140} />
      </Animated.View>

      {/* App name */}
      <Animated.Text style={[styles.appName, { opacity: textOpacity }]}>
        <Text style={styles.nameQuick}>Quick</Text>
        <Text style={styles.nameVid}>Vid</Text>
      </Animated.Text>

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        All-in-One Downloader
      </Animated.Text>

      {/* Spinner */}
      <Animated.View
        style={[styles.spinnerWrap, { transform: [{ rotate: spin }] }]}
      >
        <View style={styles.spinnerArc} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0003',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  // Dark red base fill
  bgBase: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#1A0005',
  },
  // Radial-ish centre glow (lighter red circle)
  bgGlow: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: '#6B0010',
    opacity: 0.35,
    top: '15%',
    alignSelf: 'center',
  },

  // Bottom-right swoosh shapes
  swooshBR: {
    position: 'absolute',
    width: 420,
    height: 280,
    borderRadius: 200,
    backgroundColor: '#8B0015',
    opacity: 0.55,
    bottom: -80,
    right: -120,
    transform: [{ rotate: '-20deg' }],
  },
  swooshBR2: {
    position: 'absolute',
    width: 320,
    height: 220,
    borderRadius: 160,
    backgroundColor: '#C50020',
    opacity: 0.4,
    bottom: -40,
    right: -60,
    transform: [{ rotate: '-30deg' }],
  },

  // Top-left faint curve
  swooshTL: {
    position: 'absolute',
    width: 280,
    height: 200,
    borderRadius: 140,
    backgroundColor: '#7A0010',
    opacity: 0.25,
    top: -60,
    left: -80,
    transform: [{ rotate: '20deg' }],
  },

  logoWrap: { marginBottom: 28 },

  appName: {
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  nameQuick: { color: '#FFFFFF' },
  nameVid: { color: '#FF8080' },

  tagline: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.65)',
    letterSpacing: 0.4,
    fontWeight: '500',
    marginBottom: 60,
  },

  // Spinner: a small arc rendered as a thick partial circle
  spinnerWrap: {
    position: 'absolute',
    bottom: 60,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinnerArc: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#E30613',
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
