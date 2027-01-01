import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Space, useAppTheme } from '@/theme';

export type DetailItem = {
  label: string;
  value: ReactNode;
  tabularNums?: boolean;
};

export type DetailListProps = {
  items: readonly DetailItem[];
  insideFolder?: boolean;
};

export function DetailList({ items, insideFolder = false }: DetailListProps) {
  const { colors } = useAppTheme();
  const { isCompact } = useLayout();

  const labelColor = insideFolder ? 'onFolder' : 'muted';
  const valueColor = insideFolder ? 'onFolder' : 'ink';
  const dividerColor = insideFolder ? colors.folderLine : colors.line;

  return (
    <View style={styles.list}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <View
            key={item.label}
            style={[
              styles.row,
              !isCompact && styles.rowWide,
              !isLast && {
                borderBottomWidth: BorderWidth.hairline,
                borderBottomColor: dividerColor,
              },
            ]}>
            <AppText
              variant="label"
              color={labelColor}
              style={!isCompact ? styles.labelWide : undefined}>
              {item.label}
            </AppText>
            <View style={styles.valueWrap}>
              {typeof item.value === 'string' ? (
                <AppText variant="body" color={valueColor} tabularNums={item.tabularNums}>
                  {item.value}
                </AppText>
              ) : (
                item.value
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
  },
  row: {
    paddingVertical: Space.md,
    gap: Space.xs,
  },
  rowWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.lg,
  },
  labelWide: {
    width: 148,
    flexShrink: 0,
  },
  valueWrap: {
    flex: 1,
  },
});
