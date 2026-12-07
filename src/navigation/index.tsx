import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';
import { useTheme } from '../hooks/useTheme';
import {
  RootStackParamList,
  HomeStackParamList,
  SettingsStackParamList,
  BottomTabParamList,
} from './types';

import { SplashScreen } from '../screens/SplashScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { VideoPreviewScreen } from '../screens/VideoPreviewScreen';
import { DownloadProgressScreen } from '../screens/DownloadProgressScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { DownloadsScreen } from '../screens/DownloadsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { PrivacyPolicyScreen } from '../screens/PrivacyPolicyScreen';
import { TermsOfServiceScreen } from '../screens/TermsOfServiceScreen';
import { CopyrightInfoScreen } from '../screens/CopyrightInfoScreen';
import { AboutScreen } from '../screens/AboutScreen';

const RootStack    = createNativeStackNavigator<RootStackParamList>();
const HomeStack    = createNativeStackNavigator<HomeStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();
const Tab          = createBottomTabNavigator<BottomTabParamList>();

function HomeStackNavigator() {
  const { colors } = useTheme();

  const headerOptions = {
    headerTintColor: COLORS.primary,
    headerStyle: { backgroundColor: colors.card },
    headerTitleStyle: { color: colors.text, fontWeight: '700' as const },
    headerBackTitle: 'Back',
  };

  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={HomeScreen} />

      <HomeStack.Screen
        name="VideoPreview"
        component={VideoPreviewScreen}
        options={{ headerShown: true, headerTitle: 'Choose Quality', ...headerOptions }}
      />

      <HomeStack.Screen
        name="DownloadProgress"
        component={DownloadProgressScreen}
        options={{ headerShown: true, headerTitle: 'Downloading', ...headerOptions }}
      />
    </HomeStack.Navigator>
  );
}

function SettingsStackNavigator() {
  const { colors } = useTheme();

  const headerOptions = {
    headerTintColor: COLORS.primary,
    headerStyle: { backgroundColor: colors.card },
    headerTitleStyle: { color: colors.text, fontWeight: '700' as const },
    headerBackTitle: 'Back',
  };

  return (
    <SettingsStack.Navigator screenOptions={{ headerShown: false }}>
      <SettingsStack.Screen name="SettingsMain" component={SettingsScreen} />

      <SettingsStack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicyScreen}
        options={{ headerShown: true, headerTitle: 'Privacy Policy', ...headerOptions }}
      />

      <SettingsStack.Screen
        name="TermsOfService"
        component={TermsOfServiceScreen}
        options={{ headerShown: true, headerTitle: 'Terms of Service', ...headerOptions }}
      />

      <SettingsStack.Screen
        name="CopyrightInfo"
        component={CopyrightInfoScreen}
        options={{ headerShown: true, headerTitle: 'Copyright Information', ...headerOptions }}
      />

      <SettingsStack.Screen
        name="About"
        component={AboutScreen}
        options={{ headerShown: true, headerTitle: 'About QuickVid', ...headerOptions }}
      />
    </SettingsStack.Navigator>
  );
}

function BottomTabs() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const safeBottom = Math.max(insets.bottom, 4);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
            HomeTab:   { active: 'home',           inactive: 'home-outline' },
            Downloads: { active: 'cloud-download', inactive: 'cloud-download-outline' },
            History:   { active: 'time',           inactive: 'time-outline' },
            Settings:  { active: 'settings',       inactive: 'settings-outline' },
          };
          const iconSet = icons[route.name] ?? { active: 'grid', inactive: 'grid-outline' };
          return <Ionicons name={focused ? iconSet.active : iconSet.inactive} size={22} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          paddingTop: 6,
          paddingBottom: safeBottom,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          includeFontPadding: false,
          lineHeight: 14,
          marginBottom: 2,
        },
        tabBarIconStyle: { marginBottom: 2 },
        headerShown: false,
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStackNavigator} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Downloads" component={DownloadsScreen} options={{ tabBarLabel: 'Downloads' }} />
      <Tab.Screen name="History" component={HistoryScreen} options={{ tabBarLabel: 'History' }} />
      <Tab.Screen name="Settings" component={SettingsStackNavigator} options={{ tabBarLabel: 'Settings' }} />
    </Tab.Navigator>
  );
}

export function AppNavigation() {
  const { isDark, colors } = useTheme();

  return (
    <NavigationContainer
      theme={{
        dark: isDark,
        colors: {
          primary: COLORS.primary,
          background: colors.background,
          card: colors.card,
          text: colors.text,
          border: colors.border,
          notification: COLORS.error,
        },
        fonts: {
          regular: { fontFamily: 'System', fontWeight: 'normal' as const },
          medium:  { fontFamily: 'System', fontWeight: '500' as const },
          bold:    { fontFamily: 'System', fontWeight: '700' as const },
          heavy:   { fontFamily: 'System', fontWeight: '800' as const },
        },
      }}
    >
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Splash" component={SplashScreen} />
        <RootStack.Screen name="MainTabs" component={BottomTabs} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
