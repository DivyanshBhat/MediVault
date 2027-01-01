import { useEffect, useState, type PropsWithChildren } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { getFocusRingStyle } from '@/components/ui/focus';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export type FolderTabItem = {
  id: string;
  label: string;
};

export type FolderTabsProps = {
  tabs: readonly FolderTabItem[];
  activeId: string;
  onSelect: (id: string) => void;
  accessibilityLabel?: string;
  singleHeading?: boolean;
};

export function FolderTabs({
  tabs,
  activeId,
  onSelect,
  accessibilityLabel = 'Patient filter',
  singleHeading = false,
}: FolderTabsProps) {
  const { colors } = useAppTheme();
  const [focusedId, setFocusedId] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !focusedId) return;
    if (tabs.length < 2) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const idx = tabs.findIndex((t) => t.id === focusedId);
      if (idx === -1) return;
      e.preventDefault();
      const nextIdx =
        e.key === 'ArrowRight'
          ? (idx + 1) % tabs.length
          : (idx - 1 + tabs.length) % tabs.length;
      onSelect(tabs[nextIdx].id);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [focusedId, onSelect, tabs]);

  if (singleHeading && tabs[0]) {
    return (
      <View style={styles.singleTabRow}>
        <View
          style={[
            styles.singleTab,
            {
              backgroundColor: colors.folder,
              borderColor: colors.folderLine,
            },
          ]}>
          <AppText variant="title1" color="onFolder" headingLevel={1}>
            {tabs[0].label}
          </AppText>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.tabRow}
      style={styles.scroll}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelect(tab.id)}
            onFocus={() => setFocusedId(tab.id)}
            onBlur={() => setFocusedId((prev) => (prev === tab.id ? null : prev))}
            style={(state) => {
              const hovered = (state as { hovered?: boolean }).hovered ?? false;
              return [
                styles.tab,
                {
                  minHeight: Layout.minTouchTarget,
                  backgroundColor: isActive
                    ? colors.folder
                    : hovered || state.pressed
                      ? colors.primarySoft
                      : colors.sunken,
                  borderColor: isActive ? colors.folderLine : colors.line,
                  borderBottomColor: isActive ? colors.folder : colors.folderLine,
                  marginBottom: isActive ? -BorderWidth.hairline : 0,
                  zIndex: isActive ? 2 : 1,
                },
                getFocusRingStyle(colors.focus, focusedId === tab.id),
              ];
            }}>
            <AppText
              variant={isActive ? 'bodyStrong' : 'body'}
              color={isActive ? 'onFolder' : 'muted'}
              numberOfLines={1}>
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export type FolderFlapProps = PropsWithChildren<{
  squareTopLeft?: boolean;
}>;

export function FolderFlap({ children, squareTopLeft = true }: FolderFlapProps) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.flap,
        {
          backgroundColor: colors.folder,
          borderColor: colors.folderLine,
          borderTopLeftRadius: squareTopLeft ? Radius.none : Radius.panel,
        },
      ]}>
      {children}
    </View>
  );
}

export function FolderStrip({ squareTopLeft = true }: { squareTopLeft?: boolean }) {
  const { colors } = useAppTheme();

  return (
    <View
      accessible={false}
      style={[
        styles.strip,
        {
          backgroundColor: colors.folder,
          borderColor: colors.folderLine,
          borderTopLeftRadius: squareTopLeft ? Radius.none : Radius.panel,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  scroll: {
    zIndex: 2,
    flexGrow: 0,
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Space.xs,
    paddingRight: Space.lg,
  },
  tab: {
    paddingHorizontal: Space.lg,
    paddingVertical: Space.sm,
    borderTopLeftRadius: Radius.panel,
    borderTopRightRadius: Radius.panel,
    borderTopWidth: BorderWidth.hairline,
    borderLeftWidth: BorderWidth.hairline,
    borderRightWidth: BorderWidth.hairline,
    borderBottomWidth: BorderWidth.hairline,
    justifyContent: 'center',
    alignItems: 'center',
  },
  singleTabRow: {
    flexDirection: 'row',
    zIndex: 2,
    marginBottom: -BorderWidth.hairline,
  },
  singleTab: {
    paddingHorizontal: Space.xl,
    paddingVertical: Space.md,
    borderTopLeftRadius: Radius.panel,
    borderTopRightRadius: Radius.panel,
    borderTopWidth: BorderWidth.hairline,
    borderLeftWidth: BorderWidth.hairline,
    borderRightWidth: BorderWidth.hairline,
    borderBottomWidth: 0,
    maxWidth: '100%',
  },
  strip: {
    height: 8,
    width: '100%',
    borderTopWidth: BorderWidth.hairline,
    borderLeftWidth: BorderWidth.hairline,
    borderRightWidth: BorderWidth.hairline,
    borderBottomWidth: BorderWidth.hairline,
    zIndex: 1,
  },
  flap: {
    borderWidth: BorderWidth.hairline,
    borderBottomLeftRadius: Radius.panel,
    borderBottomRightRadius: Radius.panel,
    borderTopRightRadius: Radius.panel,
    padding: Space.lg,
    gap: Space.md,
    zIndex: 1,
  },
});
