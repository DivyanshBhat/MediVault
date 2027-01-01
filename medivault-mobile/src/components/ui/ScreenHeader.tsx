import { useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { getFocusRingStyle } from '@/components/ui/focus';
import { Icon } from '@/components/ui/Icon';
import { useLayout } from '@/lib/useLayout';
import { Layout, Radius, Space, useAppTheme } from '@/theme';

export type ScreenHeaderProps = {
  title: string;
  context?: string;
  backLabel?: string;
  backHref?: Href;
  onBack?: () => void;
  actions?: ReactNode;
  hideTitle?: boolean;
};

export function ScreenHeader({
  title,
  context,
  backLabel,
  backHref,
  onBack,
  actions,
  hideTitle = false,
}: ScreenHeaderProps) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isCompact } = useLayout();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.root}>
      {backLabel ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Back to ${backLabel}`}
          onPress={handleBack}
          style={(state) => {
            const focused = (state as { focused?: boolean }).focused ?? false;
            return [
              styles.backLink,
              {
                minHeight: Layout.minTouchTarget,
                backgroundColor: state.pressed ? colors.primarySoft : 'transparent',
              },
              getFocusRingStyle(colors.focus, focused),
            ];
          }}>
          <Icon name="caret-left" size={20} color="primary" />
          <AppText variant="bodyStrong" color="primary">
            {backLabel}
          </AppText>
        </Pressable>
      ) : null}

      <View style={[styles.row, isCompact && styles.rowCompact]}>
        {!hideTitle ? (
          <View style={styles.titleBlock}>
            <AppText variant="title1" headingLevel={1}>
              {title}
            </AppText>
            {context ? (
              <AppText variant="meta" color="muted" tabularNums>
                {context}
              </AppText>
            ) : null}
          </View>
        ) : null}

        {actions ? (
          <View style={[styles.actions, isCompact && styles.actionsCompact]}>{actions}</View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Space.sm,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Space.xs,
    paddingRight: Space.sm,
    borderRadius: Radius.control,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Space.lg,
    flexWrap: 'wrap',
  },
  rowCompact: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  titleBlock: {
    flex: 1,
    minWidth: 220,
    gap: Space.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Space.sm,
  },
  actionsCompact: {
    width: '100%',
  },
});
