import { useRouter } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Icon, MediVaultWordmark } from '@/components/ui/Icon';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export function AuthShell({ children }: PropsWithChildren) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isExpandedOrUp, pagePadding } = useLayout();
  const insets = useSafeAreaInsets();

  const legalFooter = (
    <View style={styles.legalRow}>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push('/legal/terms')}>
        <AppText variant="small" color="primary">
          Terms of Service
        </AppText>
      </Pressable>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push('/legal/privacy-policy')}>
        <AppText variant="small" color="primary">
          Privacy Policy
        </AppText>
      </Pressable>
    </View>
  );

  const previewNote = (
    <View
      style={[
        styles.note,
        { backgroundColor: colors.warningSoft, borderColor: colors.warning },
      ]}>
      <Icon name="info" size={20} color="warning" />
      <AppText variant="small" color="warning" style={styles.noteText}>
        Preview build. Accounts are simulated. Do not enter a real password.
      </AppText>
    </View>
  );

  const formContent = (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={[styles.flex, { backgroundColor: colors.canvas }]}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingHorizontal: pagePadding,
          paddingTop: Platform.OS === 'web' ? pagePadding : insets.top + pagePadding,
          paddingBottom: Math.max(insets.bottom, Space.xxl),
        },
      ]}>
      <View
        nativeID="main-content"
        role={Platform.OS === 'web' ? 'main' : undefined}
        style={styles.formCol}>
        {!isExpandedOrUp ? (
          <View style={styles.compactMark}>
            <MediVaultWordmark />
          </View>
        ) : null}

        {previewNote}
        {children}
        <View style={[styles.footerDivider, { borderTopColor: colors.line }]}>
          {legalFooter}
        </View>
      </View>
    </ScrollView>
  );

  if (isExpandedOrUp) {
    return (
      <View style={[styles.splitRoot, { backgroundColor: colors.canvas }]}>
        <View
          style={[
            styles.leftPanel,
            {
              backgroundColor: colors.primary,
              padding: Space.xxxl,
            },
          ]}>
          <MediVaultWordmark color="onPrimary" markColor="onPrimary" />
          <AppText variant="display" color="onPrimary" style={styles.tagline}>
            Your family’s complete medical history. One tap away.
          </AppText>
        </View>
        <View style={styles.rightPanel}>{formContent}</View>
      </View>
    );
  }

  if (Platform.OS === 'web') {
    return formContent;
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.canvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {formContent}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  splitRoot: {
    flex: 1,
    flexDirection: 'row',
  },
  leftPanel: {
    width: '44%',
    justifyContent: 'space-between',
  },
  rightPanel: {
    flex: 1,
  },
  tagline: {
    maxWidth: 420,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  formCol: {
    width: '100%',
    maxWidth: Layout.maxWidth.authForm,
    alignSelf: 'center',
    gap: Space.xl,
  },
  compactMark: {
    alignSelf: 'flex-start',
  },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.sm,
    padding: Space.md,
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.control,
  },
  noteText: {
    flex: 1,
  },
  footerDivider: {
    borderTopWidth: BorderWidth.hairline,
    paddingTop: Space.lg,
  },
  legalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.xl,
  },
});
