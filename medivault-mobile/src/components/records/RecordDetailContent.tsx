import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  DocumentPreview,
  type DocumentPreviewState,
} from '@/components/records/DocumentPreview';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DetailList, type DetailItem } from '@/components/ui/DetailList';
import { useData } from '@/data/DataProvider';
import type { MedicalRecord, Patient } from '@/data/types';
import {
  formatDate,
  formatFileSize,
  mimeTypeToShortLabel,
  RECORD_CATEGORY_LABELS,
} from '@/lib/format';
import { ROUTES } from '@/lib/routes';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export type RecordDetailContentProps = {
  record: MedicalRecord;
  patient: Patient | undefined;
  compactPane?: boolean;
  onDeleted?: () => void;
  previewStateOverride?: DocumentPreviewState;
};

export function RecordDetailContent({
  record,
  patient,
  compactPane = false,
  onDeleted,
  previewStateOverride,
}: RecordDetailContentProps) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isExpandedOrUp } = useLayout();
  const { deleteRecord, showNotice } = useData();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const patientName = patient?.fullName ?? 'Unknown patient';
  const isInactive = patient?.status === 'inactive';

  const details: DetailItem[] = [
    {
      label: 'Patient',
      value: patient ? (
        <View style={styles.patientValue}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Open ${patientName}`}
            onPress={() => router.push(ROUTES.patient(patient.id))}>
            <AppText variant="bodyStrong" color="primary">
              {patientName}
            </AppText>
          </Pressable>
          {isInactive ? (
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
      ) : (
        patientName
      ),
    },
    { label: 'Category', value: RECORD_CATEGORY_LABELS[record.category] },
    { label: 'Record date', value: formatDate(record.recordDate), tabularNums: true },
    { label: 'Date added', value: formatDate(record.addedAt), tabularNums: true },
    { label: 'File name', value: record.fileName },
    { label: 'File type', value: mimeTypeToShortLabel(record.mimeType) },
    { label: 'File size', value: formatFileSize(record.fileSizeBytes), tabularNums: true },
  ];

  if (record.description) {
    details.push({ label: 'Description', value: record.description });
  }

  const handleDownload = () => {
    showNotice('Downloads are not available in this preview.', 'info');
  };

  const handleConfirmDelete = async () => {
    setConfirmDeleteOpen(false);
    await deleteRecord(record.id);
    showNotice('Record deleted from sample data.', 'success');
    if (onDeleted) {
      onDeleted();
    } else {
      router.replace(ROUTES.records);
    }
  };

  const useSideBySide = isExpandedOrUp && !compactPane;

  return (
    <View style={styles.root}>
      <View style={[styles.layout, useSideBySide && styles.layoutWide]}>
        <View style={useSideBySide ? styles.previewWide : styles.fullWidth}>
          <DocumentPreview
            fileName={record.fileName}
            mimeType={record.mimeType}
            fileSizeBytes={record.fileSizeBytes}
            state={previewStateOverride ?? 'unavailable'}
          />
        </View>

        <View
          style={[
            styles.detailsPanel,
            useSideBySide && styles.detailsSide,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}>
          <DetailList items={details} />
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          label="Download"
          icon="download-simple"
          variant="secondary"
          onPress={handleDownload}
        />
        {!isInactive ? (
          <Button
            label="Delete record"
            icon="trash"
            variant="dangerQuiet"
            onPress={() => setConfirmDeleteOpen(true)}
          />
        ) : (
          <AppText variant="small" color="muted">
            This profile is inactive, so this record is read only.
          </AppText>
        )}
      </View>

      <ConfirmDialog
        visible={confirmDeleteOpen}
        title={`Delete “${record.title}”?`}
        body={`This removes the record from ${patientName}’s sample file.`}
        confirmLabel="Delete record"
        cancelLabel="Keep record"
        destructive
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Space.xl,
  },
  layout: {
    gap: Space.xl,
  },
  layoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  previewWide: {
    flex: 1,
    minWidth: 0,
  },
  fullWidth: {
    width: '100%',
  },
  detailsPanel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.xs,
  },
  detailsSide: {
    width: Layout.recordDetailSideWidth,
    flexShrink: 0,
  },
  patientValue: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Space.sm,
  },
  statusTag: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.tag,
    paddingHorizontal: Space.sm,
    paddingVertical: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Space.md,
  },
});
