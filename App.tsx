import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { ThemeProvider, useThemeContext } from './src/context/ThemeContext';
import { DownloadProvider } from './src/context/DownloadContext';
import { ActiveDownloadProvider } from './src/context/ActiveDownloadContext';
import { AppNavigation } from './src/navigation';

function Root() {
  const { colorScheme } = useThemeContext();
  const isDark = colorScheme === 'dark';

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <DownloadProvider>
        <ActiveDownloadProvider>
          <AppNavigation />
        </ActiveDownloadProvider>
      </DownloadProvider>
    </>
  );
}

export default function App() {
  // Ensure the Ionicons font is registered before any icon renders.
  // The @expo/vector-icons 15.x ships a 50-glyph stub TTF; without this gate
  // icons render as garbled characters on the first paint in release builds
  // because componentDidMount async-loads the font after the initial render.
  const [fontsLoaded, fontError] = useFonts(Ionicons.font);

  if (!fontsLoaded && !fontError) {
    return <View style={{ flex: 1 }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <Root />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
