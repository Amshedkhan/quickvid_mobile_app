import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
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
