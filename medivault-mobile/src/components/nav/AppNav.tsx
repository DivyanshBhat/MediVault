import { usePathname, useRouter, type Href } from 'expo-router';
import { useState, type PropsWithChildren } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { getFocusRingStyle } from '@/components/ui/focus';
import { Icon, MediVaultWordmark, type IconName } from '@/components/ui/Icon';
import { useData } from '@/data/DataProvider';
import { ROUTES } from '@/lib/routes';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

type NavItemDef = {
  key: 'home' | 'records' | 'upload' | 'patients' | 'account';
  label: string;
  href: Href;
  icon: IconName;
  match: (pathname: string) => boolean;
};

const NAV_ITEMS: readonly NavItemDef[] = [
  {
    key: 'home',
    label: 'Home',
    href: ROUTES.home,
    icon: 'house',
    match: (p) => p === '/' || p === '/index',
  },
  {
    key: 'records',
    label: 'Records',
    href: ROUTES.records,
    icon: 'files',
    match: (p) => p === '/records' || p.startsWith('/records/'),
  },
  {
    key: 'upload',
    label: 'Upload',
    href: ROUTES.upload,
    icon: 'upload-simple',
    match: (p) => p === '/upload',
  },
  {
    key: 'patients',
    label: 'Patients',
    href: ROUTES.patients,
    icon: 'users',
    match: (p) => p === '/patients' || p.startsWith('/patients/'),
  },
  {
    key: 'account',
    label: 'Account',
    href: ROUTES.account,
    icon: 'user-circle',
    match: (p) => p === '/account' || p.startsWith('/account/'),
  },
];

const SIDEBAR_MAIN_KEYS: readonly NavItemDef['key'][] = ['home', 'records', 'patients'];

export function AppNav({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const router = useRouter();
  const { colors } = useAppTheme();
  const { breakpoint, isCompact, isMedium } = useLayout();
  const { account } = useData();
  const insets = useSafeAreaInsets();
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [skipFocused, setSkipFocused] = useState(false);

  const navigate = (href: Href) => {
    router.push(href);
  };

  const skipLink =
    Platform.OS === 'web' ? (
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Skip to main content"
        onFocus={() => setSkipFocused(true)}
        onBlur={() => setSkipFocused(false)}
        onPress={() => {
          if (typeof document !== 'undefined') {
            const target = document.getElementById('main-content');
            if (target) {
              target.setAttribute('tabindex', '-1');
              target.focus();
            }
          }
        }}
        style={[
          styles.skipLink,
          skipFocused ? styles.skipLinkVisible : styles.skipLinkHidden,
          { backgroundColor: colors.primary, borderColor: colors.focus },
        ]}>
        <AppText variant="bodyStrong" color="onPrimary">
          Skip to main content
        </AppText>
      </Pressable>
    ) : null;

  if (isCompact) {
    return (
      <View style={[styles.rootCompact, { backgroundColor: colors.canvas }]}>
        {skipLink}
        <View style={styles.content}>{children}</View>
        <View
          role={Platform.OS === 'web' ? 'navigation' : undefined}
          accessibilityLabel="Primary navigation"
          style={[
            styles.bottomBar,
            {
              backgroundColor: colors.surface,
              borderTopColor: colors.line,
              paddingBottom: insets.bottom,
              height: Layout.nav.bottomBarHeight + insets.bottom,
            },
          ]}>
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            const isUpload = item.key === 'upload';
            return (
              <Pressable
                key={item.key}
                accessibilityRole={isUpload ? 'button' : 'link'}
                accessibilityLabel={isUpload ? 'Upload record' : item.label}
                accessibilityState={{ selected: !isUpload && active }}
                onPress={() => navigate(item.href)}
                onFocus={() => setFocusedKey(item.key)}
                onBlur={() => setFocusedKey((prev) => (prev === item.key ? null : prev))}
                style={(state) => [
                  styles.bottomSlot,
                  {
                    backgroundColor: state.pressed ? colors.primarySoft : 'transparent',
                  },
                  getFocusRingStyle(colors.focus, focusedKey === item.key),
                ]}>
                {isUpload ? (
                  <View
                    style={[
                      styles.uploadChipCompact,
                      { backgroundColor: colors.primary },
                    ]}>
                    <Icon name={item.icon} size={20} color="onPrimary" />
                  </View>
                ) : (
                  <View
                    style={[
                      styles.activePill,
                      active && { backgroundColor: colors.primarySoft },
                    ]}>
                    <Icon name={item.icon} size={24} color={active ? 'primary' : 'muted'} />
                  </View>
                )}
                <AppText variant="nav" color={isUpload || active ? 'primary' : 'muted'} numberOfLines={1}>
                  {item.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  if (isMedium) {
    const railItems: NavItemDef[] = [
      NAV_ITEMS.find((i) => i.key === 'upload')!,
      NAV_ITEMS.find((i) => i.key === 'home')!,
      NAV_ITEMS.find((i) => i.key === 'records')!,
      NAV_ITEMS.find((i) => i.key === 'patients')!,
      NAV_ITEMS.find((i) => i.key === 'account')!,
    ];

    return (
      <View style={[styles.rootRow, { backgroundColor: colors.canvas }]}>
        {skipLink}
        <View
          role={Platform.OS === 'web' ? 'navigation' : undefined}
          accessibilityLabel="Primary navigation"
          style={[
            styles.rail,
            {
              width: Layout.nav.railWidth,
              backgroundColor: colors.surface,
              borderRightColor: colors.line,
              paddingTop: Math.max(insets.top, Space.lg),
              paddingBottom: Math.max(insets.bottom, Space.lg),
            },
          ]}>
          {railItems.map((item) => {
            const active = item.match(pathname);
            const isUpload = item.key === 'upload';
            return (
              <Pressable
                key={item.key}
                accessibilityRole={isUpload ? 'button' : 'link'}
                accessibilityLabel={isUpload ? 'Upload record' : item.label}
                accessibilityState={{ selected: !isUpload && active }}
                onPress={() => navigate(item.href)}
                onFocus={() => setFocusedKey(item.key)}
                onBlur={() => setFocusedKey((prev) => (prev === item.key ? null : prev))}
                style={(state) => {
                  const hovered = (state as { hovered?: boolean }).hovered ?? false;
                  return [
                    styles.railItem,
                    {
                      backgroundColor: isUpload
                        ? hovered || state.pressed
                          ? colors.primaryPressed
                          : colors.primary
                        : active || hovered || state.pressed
                          ? colors.primarySoft
                          : 'transparent',
                    },
                    getFocusRingStyle(colors.focus, focusedKey === item.key),
                  ];
                }}>
                <Icon
                  name={item.icon}
                  size={24}
                  color={isUpload ? 'onPrimary' : active ? 'primary' : 'muted'}
                />
                <AppText
                  variant="nav"
                  color={isUpload ? 'onPrimary' : active ? 'primary' : 'muted'}
                  numberOfLines={1}>
                  {item.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.content}>{children}</View>
      </View>
    );
  }

  // Expanded & wide: 240 px sidebar
  const accountItem = NAV_ITEMS.find((i) => i.key === 'account')!;
  const accountActive = accountItem.match(pathname);

  return (
    <View
      data-breakpoint={breakpoint}
      style={[styles.rootRow, { backgroundColor: colors.canvas }]}>
      {skipLink}
      <View
        role={Platform.OS === 'web' ? 'navigation' : undefined}
        accessibilityLabel="Primary navigation"
        style={[
          styles.sidebar,
          {
            width: Layout.nav.sidebarWidth,
            backgroundColor: colors.surface,
            borderRightColor: colors.line,
            paddingTop: Math.max(insets.top, Space.xl),
            paddingBottom: Math.max(insets.bottom, Space.lg),
          },
        ]}>
        <View style={styles.sidebarTop}>
          <View style={styles.wordmarkWrap}>
            <MediVaultWordmark />
          </View>

          <Button
            label="Upload record"
            icon="upload-simple"
            variant="primary"
            fullWidth
            onPress={() => navigate('/upload')}
          />

          <View style={styles.sidebarLinks}>
            {SIDEBAR_MAIN_KEYS.map((key) => {
              const item = NAV_ITEMS.find((i) => i.key === key)!;
              const active = item.match(pathname);
              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="link"
                  accessibilityLabel={item.label}
                  accessibilityState={{ selected: active }}
                  onPress={() => navigate(item.href)}
                  onFocus={() => setFocusedKey(item.key)}
                  onBlur={() => setFocusedKey((prev) => (prev === item.key ? null : prev))}
                  style={(state) => {
                    const hovered = (state as { hovered?: boolean }).hovered ?? false;
                    return [
                      styles.sidebarLink,
                      {
                        backgroundColor:
                          active || hovered || state.pressed ? colors.primarySoft : 'transparent',
                      },
                      getFocusRingStyle(colors.focus, focusedKey === item.key),
                    ];
                  }}>
                  <Icon name={item.icon} size={24} color={active ? 'primary' : 'muted'} />
                  <AppText variant="bodyStrong" color={active ? 'primary' : 'ink'}>
                    {item.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.sidebarFooter, { borderTopColor: colors.line }]}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Account, ${account.fullName}`}
            accessibilityState={{ selected: accountActive }}
            onPress={() => navigate(ROUTES.account)}
            onFocus={() => setFocusedKey('account')}
            onBlur={() => setFocusedKey((prev) => (prev === 'account' ? null : prev))}
            style={(state) => {
              const hovered = (state as { hovered?: boolean }).hovered ?? false;
              return [
                styles.sidebarLink,
                {
                  backgroundColor:
                    accountActive || hovered || state.pressed ? colors.primarySoft : 'transparent',
                },
                getFocusRingStyle(colors.focus, focusedKey === 'account'),
              ];
            }}>
            <Icon name="user-circle" size={24} color={accountActive ? 'primary' : 'muted'} />
            <View style={styles.accountMeta}>
              <AppText variant="bodyStrong" color={accountActive ? 'primary' : 'ink'} numberOfLines={1}>
                Account
              </AppText>
              <AppText variant="small" color="muted" numberOfLines={1}>
                {account.fullName}
              </AppText>
            </View>
          </Pressable>
        </View>
      </View>

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  rootCompact: {
    flex: 1,
  },
  rootRow: {
    flex: 1,
    flexDirection: 'row',
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  skipLink: {
    position: 'absolute',
    left: Space.sm,
    top: Space.sm,
    zIndex: 1000,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.sm,
    borderRadius: Radius.control,
    borderWidth: BorderWidth.strong,
  },
  skipLinkHidden: {
    opacity: 0,
    pointerEvents: 'none',
    top: -100,
  },
  skipLinkVisible: {
    opacity: 1,
    top: Space.sm,
  },
  bottomBar: {
    flexDirection: 'row',
    borderTopWidth: BorderWidth.hairline,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: Space.xs,
  },
  bottomSlot: {
    flex: 1,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: Space.xs,
    borderRadius: Radius.control,
  },
  activePill: {
    paddingHorizontal: Space.sm,
    paddingVertical: 2,
    borderRadius: Radius.control,
  },
  uploadChipCompact: {
    width: Layout.nav.uploadCompactWidth,
    height: Layout.nav.uploadCompactHeight,
    borderRadius: Radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rail: {
    borderRightWidth: BorderWidth.hairline,
    alignItems: 'center',
    paddingHorizontal: Space.sm,
    gap: Space.sm,
    flexShrink: 0,
  },
  railItem: {
    width: '100%',
    minHeight: 56,
    borderRadius: Radius.control,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.xs,
    paddingVertical: Space.sm,
  },
  sidebar: {
    borderRightWidth: BorderWidth.hairline,
    paddingHorizontal: Space.lg,
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  sidebarTop: {
    gap: Space.xl,
  },
  wordmarkWrap: {
    paddingHorizontal: Space.xs,
  },
  sidebarLinks: {
    gap: Space.xs,
  },
  sidebarLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    minHeight: Layout.minTouchTarget,
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm,
    borderRadius: Radius.control,
  },
  sidebarFooter: {
    borderTopWidth: BorderWidth.hairline,
    paddingTop: Space.md,
  },
  accountMeta: {
    flex: 1,
    minWidth: 0,
  },
});
