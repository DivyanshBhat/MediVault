import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { getFocusRingStyle } from '@/components/ui/focus';
import { Icon } from '@/components/ui/Icon';
import type { MedicalRecord } from '@/data/types';
import {
  formatDate,
  formatDateColumnParts,
  RECORD_CATEGORY_LABELS,
} from '@/lib/format';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export type RecordRowProps = {
  record: MedicalRecord;
  patientName: string;
  patientInactive?: boolean;
  selected?: boolean;
  isLast?: boolean;
  showYear?: boolean;
  onPress: () => void;
};

export function RecordRow({
  record,
  patientName,
  patientInactive = false,
  selected = false,
  isLast = false,
  showYear = false,
  onPress,
}: RecordRowProps) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);

  const dateParts = formatDateColumnParts(record.recordDate);
  const categoryLabel = RECORD_CATEGORY_LABELS[record.category];
  const accessibilityLabel = [
    record.title,
    patientName,
    patientInactive ? 'Inactive' : null,
    categoryLabel,
    formatDate(record.recordDate),
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={(state) => {
        const hovered = (state as { hovered?: boolean }).hovered ?? false;
        return [
          styles.row,
          {
            minHeight: Layout.rowMinHeight,
            backgroundColor: selected || hovered || state.pressed ? colors.primarySoft : colors.surface,
            borderBottomColor: colors.line,
            borderBottomWidth: isLast ? 0 : BorderWidth.hairline,
          },
          getFocusRingStyle(colors.focus, focused),
        ];
      }}>
      <View style={styles.dateCol}>
        <AppText variant="dateDay" tabularNums style={styles.dateDay}>
          {dateParts.day}
        </AppText>
        <AppText variant="small" color="muted" tabularNums style={styles.dateSub}>
          {dateParts.shortMonth}
        </AppText>
        {showYear ? (
          <AppText variant="small" color="muted" tabularNums style={styles.dateSub}>
            {dateParts.year}
          </AppText>
        ) : null}
      </View>

      <View style={styles.main}>
        <AppText variant="recordTitle" numberOfLines={2}>
          {record.title}
        </AppText>
        <View style={styles.metaRow}>
          <AppText variant="meta" color="muted">
            {patientName}
          </AppText>
          {patientInactive ? (
            <View
              style={[
                styles.statusTag,
                { backgroundColor: colors.sunken, borderColor: colors.line },
              ]}>
              <AppText variant="small" color="muted">
                Inactive
              </AppText>
            </View>
          ) : null}
          <AppText variant="meta" color="muted">
            {categoryLabel}
          </AppText>
        </View>
      </View>

      <Icon name="caret-right" size={20} color="muted" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
  },
  dateCol: {
    width: Layout.dateColumnWidth,
    alignItems: 'flex-start',
    flexShrink: 0,
  },
  dateDay: {
    includeFontPadding: false,
  },
  dateSub: {
    includeFontPadding: false,
    lineHeight: 16,
  },
  main: {
    flex: 1,
    gap: Space.xs,
    minWidth: 0,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: Space.md,
    rowGap: Space.xs,
  },
  statusTag: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.tag,
    paddingHorizontal: Space.sm,
    paddingVertical: 1,
  },
});
