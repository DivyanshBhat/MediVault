import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { getFocusRingStyle } from '@/components/ui/focus';
import type { MedicalRecord, Patient } from '@/data/types';
import {
  formatDate,
  formatDateColumnParts,
  formatFileSize,
  RECORD_CATEGORY_LABELS,
  type RecordMonthGroup,
} from '@/lib/format';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export type RecordTableProps = {
  groups: readonly RecordMonthGroup[];
  patientsById: Map<string, Patient>;
  selectedId?: string | null;
  onSelect: (record: MedicalRecord) => void;
};

export function RecordTable({ groups, patientsById, selectedId, onSelect }: RecordTableProps) {
  const { colors } = useAppTheme();
  const [focusedId, setFocusedId] = useState<string | null>(null);

  return (
    <View
      style={[
        styles.table,
        { borderColor: colors.folderLine, backgroundColor: colors.surface },
      ]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.folder, borderBottomColor: colors.folderLine },
        ]}>
        <AppText variant="label" color="onFolder" style={styles.colDate}>
          Date
        </AppText>
        <AppText variant="label" color="onFolder" style={styles.colRecord}>
          Record
        </AppText>
        <AppText variant="label" color="onFolder" style={styles.colPatient}>
          Patient
        </AppText>
        <AppText variant="label" color="onFolder" style={styles.colCategory}>
          Category
        </AppText>
      </View>

      {groups.map((group, groupIdx) => (
        <View key={group.key}>
          <View
            style={[
              styles.monthRow,
              { backgroundColor: colors.canvas, borderBottomColor: colors.line },
            ]}>
            <AppText variant="label" color="muted" headingLevel={2}>
              {group.heading}
            </AppText>
          </View>

          {group.records.map((record, recIdx) => {
            const patient = patientsById.get(record.patientId);
            const patientName = patient?.fullName ?? 'Unknown patient';
            const inactive = patient?.status === 'inactive';
            const isSelected = record.id === selectedId;
            const categoryLabel = RECORD_CATEGORY_LABELS[record.category];
            const dateParts = formatDateColumnParts(record.recordDate);
            const isVeryLast =
              groupIdx === groups.length - 1 && recIdx === group.records.length - 1;

            return (
              <Pressable
                key={record.id}
                accessibilityRole="button"
                accessibilityLabel={`${record.title}, ${patientName}${inactive ? ', Inactive' : ''}, ${categoryLabel}, ${formatDate(record.recordDate)}, ${formatFileSize(record.fileSizeBytes)}`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelect(record)}
                onFocus={() => setFocusedId(record.id)}
                onBlur={() => setFocusedId((prev) => (prev === record.id ? null : prev))}
                style={(state) => {
                  const hovered = (state as { hovered?: boolean }).hovered ?? false;
                  return [
                    styles.row,
                    {
                      minHeight: Layout.tableRowMinHeight,
                      backgroundColor:
                        isSelected || hovered || state.pressed ? colors.primarySoft : colors.surface,
                      borderBottomColor: colors.line,
                      borderBottomWidth: isVeryLast ? 0 : BorderWidth.hairline,
                    },
                    Platform.OS === 'web' ? styles.rowWebCursor : undefined,
                    getFocusRingStyle(colors.focus, focusedId === record.id),
                  ];
                }}>
                <View style={styles.colDate}>
                  <AppText variant="dateDay" tabularNums style={styles.dateDay}>
                    {dateParts.day}
                  </AppText>
                </View>

                <View style={styles.colRecord}>
                  <AppText variant="recordTitle" numberOfLines={2}>
                    {record.title}
                  </AppText>
                </View>

                <View style={[styles.colPatient, styles.patientCell]}>
                  <AppText variant="meta" color="muted" numberOfLines={1}>
                    {patientName}
                  </AppText>
                  {inactive ? (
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
                </View>

                <AppText variant="meta" color="muted" style={styles.colCategory}>
                  {categoryLabel}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.none,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    borderBottomWidth: BorderWidth.hairline,
    gap: Space.md,
  },
  monthRow: {
    paddingHorizontal: Space.lg,
    paddingVertical: Space.sm,
    borderBottomWidth: BorderWidth.hairline,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    gap: Space.md,
  },
  rowWebCursor: {
    cursor: 'pointer',
  } as const,
  colDate: {
    width: Layout.dateColumnWidth,
    flexShrink: 0,
    justifyContent: 'center',
  },
  dateDay: {
    includeFontPadding: false,
  },
  colRecord: {
    flex: 1,
    minWidth: 180,
    justifyContent: 'center',
  },
  colPatient: {
    width: Layout.recordTableColumns.patient,
    flexShrink: 0,
    justifyContent: 'center',
  },
  patientCell: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Space.xs,
  },
  statusTag: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.tag,
    paddingHorizontal: Space.xs,
    paddingVertical: 1,
  },
  colCategory: {
    width: Layout.recordTableColumns.category,
    flexShrink: 0,
  },
});
