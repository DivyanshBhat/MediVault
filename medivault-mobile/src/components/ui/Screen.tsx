import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLayout } from '@/lib/useLayout';
import { Layout, Space, useAppTheme } from '@/theme';

export type ScreenProps = PropsWithChildren<{
  maxWidth?: number;
  scroll?: boolean;
  withBottomNavPadding?: boolean;
  centerContent?: boolean;
  nativeID?: string;
}>;

export function Screen({
  children,
  maxWidth,
  scroll = true,
  withBottomNavPadding = true,
  centerContent = true,
  nativeID = 'main-content',
}: ScreenProps) {
  const { colors } = useAppTheme();
  const layout = useLayout();
  const insets = useSafeAreaInsets();

  const resolvedMaxWidth = maxWidth ?? layout.maxWidth;
  const bottomPad =
    layout.isCompact && withBottomNavPadding
      ? Layout.nav.bottomBarHeight + insets.bottom + Space.xxl
      : insets.bottom + Space.xxxl;

  const topPad = Platform.OS === 'web' ? layout.pagePadding : insets.top + layout.pagePadding;

  const innerStyle = [
    styles.inner,
    resolvedMaxWidth !== undefined && { maxWidth: resolvedMaxWidth },
    centerContent && styles.centered,
  ];

  const content = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={[styles.flex, { backgroundColor: colors.canvas }]}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: topPad,
          paddingBottom: bottomPad,
          paddingHorizontal: layout.pagePadding,
        },
      ]}>
      <View nativeID={nativeID} role={Platform.OS === 'web' ? 'main' : undefined} style={innerStyle}>
        {children}
      </View>
    </ScrollView>
  ) : (
    <View
      nativeID={nativeID}
      role={Platform.OS === 'web' ? 'main' : undefined}
      style={[
        styles.flex,
        {
          backgroundColor: colors.canvas,
          paddingTop: topPad,
          paddingBottom: bottomPad,
          paddingHorizontal: layout.pagePadding,
        },
      ]}>
      <View style={[styles.flex, innerStyle]}>{children}</View>
    </View>
  );

  if (Platform.OS === 'web') {
    return content;
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.canvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {content}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  inner: {
    width: '100%',
    gap: Space.xl,
  },
  centered: {
    alignSelf: 'center',
  },
});
