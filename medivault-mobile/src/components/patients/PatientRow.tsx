import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { getFocusRingStyle } from '@/components/ui/focus';
import { Icon } from '@/components/ui/Icon';
import type { Patient } from '@/data/types';
import { calculateAge, formatDate, pluralize } from '@/lib/format';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export type PatientRowProps = {
  patient: Patient;
  recordCount: number;
  latestRecordDate: string | null;
  onPress: () => void;
  isLast?: boolean;
};

export function PatientRow({
  patient,
  recordCount,
  latestRecordDate,
  onPress,
  isLast = false,
}: PatientRowProps) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);

  const age = patient.dateOfBirth ? calculateAge(patient.dateOfBirth) : null;
  const subParts: string[] = [];
  if (patient.relationship) subParts.push(patient.relationship);
  if (age !== null) subParts.push(String(age));
  const subLine = subParts.join(', ');

  const latestLabel = latestRecordDate ? `latest ${formatDate(latestRecordDate)}` : 'no records yet';
  const statsLine =
    recordCount > 0 ? `${pluralize(recordCount, 'record', 'records')}, ${latestLabel}` : '0 records';

  const accessibleLabel = [
    patient.fullName,
    patient.status === 'inactive' ? 'Inactive' : null,
    subLine || null,
    statsLine,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibleLabel}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={(state) => {
        const hovered = (state as { hovered?: boolean }).hovered ?? false;
        return [
          styles.row,
          {
            minHeight: Layout.rowMinHeight,
            backgroundColor: hovered || state.pressed ? colors.primarySoft : colors.surface,
            borderBottomColor: colors.line,
            borderBottomWidth: isLast ? 0 : BorderWidth.hairline,
          },
          getFocusRingStyle(colors.focus, focused),
        ];
      }}>
      <View style={styles.main}>
        <View style={styles.nameRow}>
          <AppText variant="recordTitle" style={styles.nameText}>
            {patient.fullName}
          </AppText>
          {patient.status === 'inactive' ? (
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
        {subLine ? (
          <AppText variant="meta" color="muted" tabularNums>
            {subLine}
          </AppText>
        ) : null}
        <AppText variant="small" color="muted" tabularNums>
          {statsLine}
        </AppText>
      </View>
      <Icon name="caret-right" size={20} color="muted" />
    </Pressable>
  );
}

export type PatientTableRowItem = {
  patient: Patient;
  recordCount: number;
  latestRecordDate: string | null;
};

export type PatientTableProps = {
  rows: readonly PatientTableRowItem[];
  onSelect: (patientId: string) => void;
};

export function PatientTable({ rows, onSelect }: PatientTableProps) {
  const { colors } = useAppTheme();
  const [focusedId, setFocusedId] = useState<string | null>(null);

  return (
    <View
      style={[
        styles.table,
        { borderColor: colors.line, backgroundColor: colors.surface },
      ]}>
      <View
        style={[
          styles.tableHeader,
          { backgroundColor: colors.sunken, borderBottomColor: colors.line },
        ]}>
        <AppText variant="label" color="muted" style={styles.colName}>
          Name
        </AppText>
        <AppText variant="label" color="muted" style={styles.colRel}>
          Relationship
        </AppText>
        <AppText variant="label" color="muted" style={styles.colAge}>
          Age
        </AppText>
        <AppText variant="label" color="muted" style={styles.colCount}>
          Records
        </AppText>
        <AppText variant="label" color="muted" style={styles.colLatest}>
          Latest record
        </AppText>
      </View>

      {rows.map((item, idx) => {
        const { patient, recordCount, latestRecordDate } = item;
        const age = patient.dateOfBirth ? calculateAge(patient.dateOfBirth) : null;
        const isLast = idx === rows.length - 1;
        return (
          <Pressable
            key={patient.id}
            accessibilityRole="button"
            accessibilityLabel={`${patient.fullName}, ${patient.relationship ?? 'Relationship not recorded'}, ${age !== null ? `age ${age}` : 'age not recorded'}, ${pluralize(recordCount, 'record', 'records')}`}
            onPress={() => onSelect(patient.id)}
            onFocus={() => setFocusedId(patient.id)}
            onBlur={() => setFocusedId((prev) => (prev === patient.id ? null : prev))}
            style={(state) => {
              const hovered = (state as { hovered?: boolean }).hovered ?? false;
              return [
                styles.tableRow,
                {
                  minHeight: Layout.tableRowMinHeight,
                  backgroundColor: hovered || state.pressed ? colors.primarySoft : colors.surface,
                  borderBottomColor: colors.line,
                  borderBottomWidth: isLast ? 0 : BorderWidth.hairline,
                },
                getFocusRingStyle(colors.focus, focusedId === patient.id),
              ];
            }}>
            <View style={[styles.colName, styles.nameRow]}>
              <AppText variant="recordTitle">{patient.fullName}</AppText>
              {patient.status === 'inactive' ? (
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
            <AppText variant="meta" color="muted" style={styles.colRel}>
              {patient.relationship ?? 'Not recorded'}
            </AppText>
            <AppText variant="meta" color="muted" tabularNums style={styles.colAge}>
              {age !== null ? String(age) : 'Not recorded'}
            </AppText>
            <AppText variant="meta" color="muted" tabularNums style={styles.colCount}>
              {String(recordCount)}
            </AppText>
            <AppText variant="meta" color="muted" tabularNums style={styles.colLatest}>
              {latestRecordDate ? formatDate(latestRecordDate) : 'None yet'}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
  },
  main: {
    flex: 1,
    gap: Space.xs,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Space.sm,
  },
  nameText: {
    flexShrink: 1,
  },
  statusTag: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.tag,
    paddingHorizontal: Space.sm,
    paddingVertical: 2,
  },
  table: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.none,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    borderBottomWidth: BorderWidth.hairline,
    gap: Space.md,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    gap: Space.md,
  },
  colName: {
    flex: 1,
    minWidth: 180,
  },
  colRel: {
    width: 140,
  },
  colAge: {
    width: 96,
  },
  colCount: {
    width: 96,
  },
  colLatest: {
    width: 148,
  },
});
