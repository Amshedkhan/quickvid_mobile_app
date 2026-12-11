import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

/**
 * Hides the bottom tab bar while this screen is focused and restores it on blur.
 * Call from any screen that is pushed onto a stack inside a tab navigator.
 */
export function useHideTabBar(navigation: any) {
  useFocusEffect(
    useCallback(() => {
      const parent = navigation.getParent?.();
      parent?.setOptions({ tabBarStyle: { display: 'none' } });
      return () => parent?.setOptions({ tabBarStyle: undefined });
    }, [navigation])
  );
}
