import React from 'react';
import { View, Image } from 'react-native';

const LOGO = require('../../../assets/quickvid-logo.png');

interface Props {
  size?: number;
}

export function QuickVidLogo({ size = 52 }: Props) {
  // borderRadius clips the white outer padding so the red squircle sits
  // cleanly on any background colour (dark splash, white card, etc.)
  const radius = Math.round(size * 0.21);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        overflow: 'hidden',
        backgroundColor: '#E30613',
        shadowColor: '#E30613',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 8,
      }}
    >
      <Image
        source={LOGO}
        style={{ width: size, height: size }}
        resizeMode="cover"
      />
    </View>
  );
}
