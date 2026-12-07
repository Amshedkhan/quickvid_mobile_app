import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../../constants/colors';

export function NetworkBanner() {
  // React Native doesn't ship a NetInfo hook natively in Expo bare.
  // We use a simple fetch-based check here as a lightweight alternative.
  const [isOffline, setIsOffline] = useState(false);
  const translateY = React.useRef(new Animated.Value(-40)).current;

  useEffect(() => {
    const check = async () => {
      try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), 3000);
        await fetch('https://quickvid.info/api/v1/app/health', {
          method: 'HEAD',
          signal: controller.signal,
        });
        clearTimeout(id);
        setIsOffline(false);
      } catch {
        setIsOffline(true);
      }
    };

    check();
    const interval = setInterval(check, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: isOffline ? 0 : -40,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOffline, translateY]);

  return (
    <Animated.View style={[styles.banner, { transform: [{ translateY }] }]}>
      <Text style={styles.text}>No internet connection</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.error,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  text: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
