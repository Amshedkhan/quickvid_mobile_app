import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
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

const TAB_CONFIG: Record<string, {
  label: string;
  active: keyof typeof Ionicons.glyphMap;
  inactive: keyof typeof Ionicons.glyphMap;
}> = {
  HomeTab:   { label: 'Home',      active: 'home',           inactive: 'home-outline' },
  Downloads: { label: 'Downloads', active: 'cloud-download', inactive: 'cloud-download-outline' },
  History:   { label: 'History',   active: 'time',           inactive: 'time-outline' },
  Settings:  { label: 'Settings',  active: 'settings',       inactive: 'settings-outline' },
};

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const safeBottom = Math.max(insets.bottom, 8);

  return (
    <View style={[styles.tabBar, { backgroundColor: colors.tabBar, paddingBottom: safeBottom }]}>
      {state.routes.map((route: (typeof state.routes)[number], index: number) => {
        const isFocused = state.index === index;
        const config = TAB_CONFIG[route.name] ?? {
          label: route.name,
          active: 'grid' as keyof typeof Ionicons.glyphMap,
          inactive: 'grid-outline' as keyof typeof Ionicons.glyphMap,
        };
        const { options } = descriptors[route.key];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        const color = isFocused ? COLORS.primary : colors.textMuted;

        return (
          <React.Fragment key={route.key}>
            {index > 0 && <View style={[styles.tabDivider, { backgroundColor: colors.tabBarBorder }]} />}
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.tabItem}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isFocused ? config.active : config.inactive}
                size={24}
                color={color}
              />
              <Text style={[styles.tabLabel, { color }]}>
                {config.label}
              </Text>
            </TouchableOpacity>
          </React.Fragment>
        );
      })}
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

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 20,
    paddingTop: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 3,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    includeFontPadding: false,
    lineHeight: 14,
  },
  tabDivider: {
    width: 1,
    height: 32,
    alignSelf: 'center',
  },
});
