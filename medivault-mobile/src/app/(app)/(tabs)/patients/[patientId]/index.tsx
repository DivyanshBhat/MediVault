import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FolderFlap, FolderTabs } from '@/components/patients/FolderTabs';
import { RecordRow } from '@/components/records/RecordRow';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DetailList, type DetailItem } from '@/components/ui/DetailList';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SelectField } from '@/components/ui/SelectField';
import { StateBlock } from '@/components/ui/StateBlock';
import { useData } from '@/data/DataProvider';
import type { RecordCategory } from '@/data/types';
import {
  calculateAge,
  formatDate,
  groupRecordsByMonth,
  RECORD_CATEGORY_OPTIONS,
} from '@/lib/format';
import { ROUTES } from '@/lib/routes';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { BorderWidth, Radius, Space, useAppTheme } from '@/theme';

const CATEGORY_FILTER_OPTIONS = [
  { value: 'all', label: 'All categories' },
  ...RECORD_CATEGORY_OPTIONS,
];

export default function PatientDetailScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const { patients, records, deactivatePatient, showNotice } = useData();

  const [category, setCategory] = useState<'all' | RecordCategory>('all');
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);

  const patient = patients.find((p) => p.id === patientId);
  useDocumentTitle(patient ? `${patient.fullName}, MediVault` : 'Patient, MediVault');

  const patientRecords = useMemo(() => {
    if (!patient) return [];
    return records.filter((r) => {
      if (r.patientId !== patient.id) return false;
      if (category !== 'all' && r.category !== category) return false;
      return true;
    });
  }, [category, patient, records]);

  const groups = useMemo(() => groupRecordsByMonth(patientRecords, 'newest'), [patientRecords]);

  if (!patient) {
    return (
      <Screen>
        <ScreenHeader title="Patient not found" backLabel="Patients" backHref={ROUTES.patients} />
        <StateBlock
          variant="empty"
          title="Patient not found"
          message="This profile is not in the current sample workspace."
          actionLabel="Back to Patients"
          onAction={() => router.replace(ROUTES.patients)}
        />
      </Screen>
    );
  }

  const isInactive = patient.status === 'inactive';
  const age = patient.dateOfBirth ? calculateAge(patient.dateOfBirth) : null;
  const dobText = patient.dateOfBirth
    ? age !== null
      ? `${formatDate(patient.dateOfBirth)} (age ${age})`
      : formatDate(patient.dateOfBirth)
    : 'Not recorded';

  const facts: DetailItem[] = [
    { label: 'Relationship', value: patient.relationship ?? 'Not recorded' },
    { label: 'Date of birth', value: dobText, tabularNums: true },
    { label: 'Gender', value: patient.gender ?? 'Not recorded' },
    { label: 'Blood group', value: patient.bloodGroup ?? 'Not recorded' },
  ];

  const handleDeactivate = async () => {
    setConfirmDeactivate(false);
    await deactivatePatient(patient.id);
    showNotice(`${patient.fullName}’s profile moved to Inactive.`, 'info');
  };

  return (
    <Screen>
      <ScreenHeader
        title={patient.fullName}
        hideTitle
        backLabel="Patients"
        backHref={ROUTES.patients}
        actions={
          !isInactive ? (
            <>
              <Button
                label="Upload record"
                icon="upload-simple"
                variant="primary"
                onPress={() => router.push(ROUTES.uploadForPatient(patient.id))}
              />
              <Button
                label="Edit"
                icon="pencil-simple"
                variant="secondary"
                onPress={() => router.push(ROUTES.editPatient(patient.id))}
              />
            </>
          ) : undefined
        }
      />

      <View>
        <FolderTabs
          tabs={[{ id: patient.id, label: patient.fullName }]}
          activeId={patient.id}
          onSelect={() => undefined}
          singleHeading
        />
        <FolderFlap squareTopLeft>
          {isInactive ? (
            <View
              style={[
                styles.statusTag,
                { backgroundColor: colors.sunken, borderColor: colors.line },
              ]}>
              <AppText variant="small" color="muted">
                Inactive, read only
              </AppText>
            </View>
          ) : null}
          <DetailList items={facts} insideFolder />
        </FolderFlap>
      </View>

      {patient.notes ? (
        <View
          style={[
            styles.notesPanel,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}>
          <AppText variant="label" color="muted">
            Notes
          </AppText>
          <AppText variant="body">{patient.notes}</AppText>
        </View>
      ) : null}

      <View style={styles.recordsSection}>
        <View style={styles.recordsHeader}>
          <AppText variant="title2" headingLevel={2}>
            Records
          </AppText>
          <View style={styles.filterWrap}>
            <SelectField
              label="Category"
              hideLabel
              options={CATEGORY_FILTER_OPTIONS}
              value={category}
              onChange={(val) => setCategory(val as 'all' | RecordCategory)}
              accessibilityLabel="Filter patient records by category"
            />
          </View>
        </View>

        {patientRecords.length === 0 ? (
          <StateBlock
            variant="empty"
            title={category === 'all' ? 'No records yet' : 'No records match this category'}
            message={
              category === 'all'
                ? isInactive
                  ? 'No records are stored for this inactive profile.'
                  : 'Upload a document to begin this patient’s history.'
                : 'Choose another category to view existing records.'
            }
            actionLabel={
              category === 'all'
                ? isInactive
                  ? undefined
                  : 'Upload record'
                : 'Show all categories'
            }
            onAction={
              category === 'all'
                ? isInactive
                  ? undefined
                  : () => router.push(ROUTES.uploadForPatient(patient.id))
                : () => setCategory('all')
            }
          />
        ) : (
          <View style={styles.groups}>
            {groups.map((group) => (
              <View key={group.key} style={styles.group}>
                <AppText variant="label" color="muted" headingLevel={3}>
                  {group.heading}
                </AppText>
                <View
                  style={[
                    styles.panel,
                    { backgroundColor: colors.surface, borderColor: colors.line },
                  ]}>
                  {group.records.map((record, idx) => (
                    <RecordRow
                      key={record.id}
                      record={record}
                      patientName={patient.fullName}
                      patientInactive={isInactive}
                      isLast={idx === group.records.length - 1}
                      onPress={() => router.push(ROUTES.record(record.id))}
                    />
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {!isInactive ? (
        <View style={[styles.footAction, { borderTopColor: colors.line }]}>
          <Button
            label="Deactivate"
            variant="dangerQuiet"
            onPress={() => setConfirmDeactivate(true)}
          />
        </View>
      ) : null}

      <ConfirmDialog
        visible={confirmDeactivate}
        title={`Deactivate ${patient.fullName}’s profile?`}
        body="The profile moves to Inactive and cannot receive new records. Existing records are kept."
        confirmLabel="Deactivate profile"
        cancelLabel="Keep active"
        destructive
        onCancel={() => setConfirmDeactivate(false)}
        onConfirm={handleDeactivate}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusTag: {
    alignSelf: 'flex-start',
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.tag,
    paddingHorizontal: Space.sm,
    paddingVertical: 2,
  },
  notesPanel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    padding: Space.lg,
    gap: Space.xs,
  },
  recordsSection: {
    gap: Space.lg,
    zIndex: 10,
  },
  recordsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
    flexWrap: 'wrap',
  },
  filterWrap: {
    minWidth: 200,
    maxWidth: 260,
    flex: 1,
  },
  groups: {
    gap: Space.xl,
  },
  group: {
    gap: Space.sm,
  },
  panel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    overflow: 'hidden',
  },
  footAction: {
    borderTopWidth: BorderWidth.hairline,
    paddingTop: Space.lg,
    alignItems: 'flex-start',
  },
});
