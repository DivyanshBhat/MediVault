import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { useData } from '@/data/DataProvider';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export function Notice() {
  const { notice, dismissNotice, isPreviewSession } = useData();
  const { colors } = useAppTheme();
  const { isCompact } = useLayout();
  const insets = useSafeAreaInsets();

  if (!notice) return null;

  const isError = notice.tone === 'error';
  const bg = isError ? colors.dangerSoft : colors.surface;
  const border = isError ? colors.danger : colors.controlLine;
  const textColor = isError ? 'danger' : 'ink';
  const iconName = isError ? 'warning-circle' : 'info';
  const iconColor = isError ? 'danger' : 'primary';

  const bottomOffset =
    isCompact && isPreviewSession
      ? Layout.nav.bottomBarHeight + insets.bottom + Space.md
      : Math.max(insets.bottom, Space.lg);

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.host,
        isCompact ? styles.hostCompact : styles.hostWide,
        { bottom: bottomOffset },
      ]}>
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.bar,
          {
            backgroundColor: bg,
            borderColor: border,
          },
        ]}>
        <Icon name={iconName} size={20} color={iconColor} />
        <AppText variant="body" color={textColor} style={styles.text}>
          {notice.message}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss notice"
          onPress={dismissNotice}
          style={styles.closeBtn}>
          <Icon name="x" size={20} color={textColor} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    zIndex: 100,
  },
  hostCompact: {
    left: Space.lg,
    right: Space.lg,
  },
  hostWide: {
    right: Space.xl,
    maxWidth: 420,
    width: '100%',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    paddingVertical: Space.md,
    paddingLeft: Space.lg,
    paddingRight: Space.sm,
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.control,
  },
  text: {
    flex: 1,
  },
  closeBtn: {
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
