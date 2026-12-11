import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContainer, getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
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
import { GeneralSettingsScreen } from '../screens/GeneralSettingsScreen';
import { AppearanceScreen } from '../screens/AppearanceScreen';

const RootStack     = createNativeStackNavigator<RootStackParamList>();
const HomeStack     = createNativeStackNavigator<HomeStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();
const Tab           = createBottomTabNavigator<BottomTabParamList>();

const BRAND = COLORS.primary;

// Screens nested inside tab stacks that should hide the bottom tab bar
const HIDE_TAB_BAR_ROUTES = new Set([
  'VideoPreview', 'DownloadProgress',
  'GeneralSettings', 'Appearance', 'PrivacyPolicy',
  'TermsOfService', 'CopyrightInfo', 'About',
]);

const TAB_CONFIG: Record<string, {
  label: string;
  active: keyof typeof Ionicons.glyphMap;
  inactive: keyof typeof Ionicons.glyphMap;
}> = {
  HomeTab:   { label: 'Home',      active: 'home',            inactive: 'home-outline' },
  History:   { label: 'History',   active: 'time',            inactive: 'time-outline' },
  Downloads: { label: 'Downloads', active: 'cloud-download',  inactive: 'cloud-download-outline' },
  Settings:  { label: 'Settings',  active: 'settings',        inactive: 'settings-outline' },
};

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  // Hide tab bar when a nested detail screen is focused (e.g. VideoPreview, Appearance, etc.)
  const focusedTabRoute = state.routes[state.index];
  const focusedNestedName = getFocusedRouteNameFromRoute(focusedTabRoute);
  if (focusedNestedName && HIDE_TAB_BAR_ROUTES.has(focusedNestedName)) return null;

  // Bottom padding: safe-area inset on phones with home indicator, 8px minimum
  const bottomPad = Math.max(insets.bottom, 8);

  return (
    <View
      style={[
        tabStyles.outer,
        {
          paddingBottom: bottomPad,
          backgroundColor: isDark ? colors.background : '#FFFFFF',
        },
      ]}
    >
      <View
        style={[
          tabStyles.inner,
          {
            backgroundColor: isDark ? colors.card : '#FFFFFF',
            borderColor: colors.border,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const config = TAB_CONFIG[route.name] ?? {
            label: route.name,
            active: 'grid' as keyof typeof Ionicons.glyphMap,
            inactive: 'grid-outline' as keyof typeof Ionicons.glyphMap,
          };
          const { options } = descriptors[route.key];
          const color = isFocused ? BRAND : (isDark ? colors.textMuted : '#8B8FA8');

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
          };
          const onLongPress = () => navigation.emit({ type: 'tabLongPress', target: route.key });

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              onLongPress={onLongPress}
              style={tabStyles.tab}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isFocused ? config.active : config.inactive}
                size={24}
                color={color}
              />
              <Text style={[tabStyles.label, { color, fontWeight: isFocused ? '700' : '500' }]}>
                {config.label}
              </Text>
              {isFocused && <View style={tabStyles.activeBar} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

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
        name="GeneralSettings"
        component={GeneralSettingsScreen}
        options={{ headerShown: true, headerTitle: 'General Settings', ...headerOptions }}
      />
      <SettingsStack.Screen
        name="Appearance"
        component={AppearanceScreen}
        options={{ headerShown: true, headerTitle: 'Appearance', ...headerOptions }}
      />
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
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="HomeTab" component={HomeStackNavigator} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Downloads" component={DownloadsScreen} />
      <Tab.Screen name="Settings" component={SettingsStackNavigator} />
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

const tabStyles = StyleSheet.create({
  // Outer fills the bottom of the screen, background matches so no gap shows
  outer: {
    paddingHorizontal: 10,
    paddingTop: 8,
  },
  // The pill card
  inner: {
    height: 68,
    borderRadius: 34,
    flexDirection: 'row',
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 6,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontSize: 11,
    includeFontPadding: false,
    lineHeight: 14,
  },
  activeBar: {
    position: 'absolute',
    bottom: 0,
    width: 44,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
    left: '50%' as any,
    transform: [{ translateX: -22 }],
  },
});
