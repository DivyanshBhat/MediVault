import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { FolderStrip, FolderTabs } from '@/components/patients/FolderTabs';
import { PatientRow } from '@/components/patients/PatientRow';
import { RecordRow } from '@/components/records/RecordRow';
import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StateBlock } from '@/components/ui/StateBlock';
import { useData } from '@/data/DataProvider';
import {
  compareDateOnly,
  formatDate,
  formatDateColumnParts,
  getFirstName,
  getPatientRecordStats,
  getPatientTabLabels,
  pluralize,
  RECORD_CATEGORY_LABELS,
} from '@/lib/format';
import { ROUTES } from '@/lib/routes';
import { useDevState } from '@/lib/useDevState';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

const HOME_COLUMNS_MIN_WIDTH = 640;

export default function HomeScreen() {
  useDocumentTitle('Home, MediVault');
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isExpandedOrUp } = useLayout();
  const { account, activePatients, patients, records } = useData();
  const devState = useDevState();

  const [activePatientTab, setActivePatientTab] = useState<string>('all');
  const [listWidth, setListWidth] = useState<number>(0);

  const validPatientTab =
    activePatientTab !== 'all' && activePatients.some((p) => p.id === activePatientTab)
      ? activePatientTab
      : 'all';

  const patientsById = useMemo(() => new Map(patients.map((p) => [p.id, p])), [patients]);
  const tabLabels = useMemo(() => getPatientTabLabels(activePatients), [activePatients]);

  const tabs = useMemo(
    () => [
      { id: 'all', label: 'All' },
      ...activePatients.map((p) => ({
        id: p.id,
        label: tabLabels.get(p.id) ?? p.fullName,
      })),
    ],
    [activePatients, tabLabels]
  );

  const recentRecords = useMemo(() => {
    return records
      .filter((r) => validPatientTab === 'all' || r.patientId === validPatientTab)
      .sort((a, b) => {
        const cmp = compareDateOnly(b.addedAt, a.addedAt);
        if (cmp !== 0) return cmp;
        return compareDateOnly(b.recordDate, a.recordDate);
      })
      .slice(0, 5);
  }, [records, validPatientTab]);

  const firstName = getFirstName(account.fullName);
  const title = `${firstName}’s family file`;
  const context = `${pluralize(activePatients.length, 'active profile', 'active profiles')}, ${pluralize(records.length, 'record', 'records')}`;

  if (devState === 'loading') {
    return (
      <Screen>
        <ScreenHeader title={title} context={context} />
        <StateBlock variant="loading" message="Loading family file" />
      </Screen>
    );
  }

  if (devState === 'error') {
    return (
      <Screen>
        <ScreenHeader title={title} context={context} />
        <StateBlock
          variant="error"
          message="Your family file could not be loaded. Try again."
          actionLabel="Try again"
          onAction={() => router.replace(ROUTES.home)}
        />
      </Screen>
    );
  }

  const showEmptyPatients = devState === 'empty' || activePatients.length === 0;
  const showColumns = listWidth >= HOME_COLUMNS_MIN_WIDTH;

  const openAllRecords = () => {
    if (validPatientTab === 'all') {
      router.push(ROUTES.records);
    } else {
      router.push({ pathname: '/records', params: { patient: validPatientTab } });
    }
  };

  return (
    <Screen>
      <ScreenHeader
        title={title}
        context={showEmptyPatients ? '0 active profiles, 0 records' : context}
      />

      {showEmptyPatients ? (
        <StateBlock
          variant="empty"
          title="Start with one family member"
          message="Add a patient profile to begin organising medical records in one place."
          actionLabel="Add patient"
          onAction={() => router.push('/patients/new')}
        />
      ) : (
        <View style={[styles.columns, isExpandedOrUp && styles.columnsWide]}>
          <View
            style={isExpandedOrUp ? styles.recordsCol : styles.fullWidth}
            onLayout={(e) => {
              const nextWidth = e.nativeEvent.layout.width;
              if (Math.abs(nextWidth - listWidth) > 1) {
                setListWidth(nextWidth);
              }
            }}>
            <View style={styles.sectionHeader}>
              <AppText variant="title2" headingLevel={2}>
                Recently added
              </AppText>
              <Pressable accessibilityRole="link" onPress={openAllRecords}>
                <AppText variant="bodyStrong" color="primary">
                  All records
                </AppText>
              </Pressable>
            </View>

            <View style={styles.folderSection}>
              <FolderTabs
                tabs={tabs}
                activeId={validPatientTab}
                onSelect={setActivePatientTab}
                accessibilityLabel="Filter recently added records by patient"
              />

              {recentRecords.length === 0 ? (
                <>
                  <FolderStrip squareTopLeft={validPatientTab === 'all'} />
                  <View style={styles.emptyGap}>
                    <StateBlock
                      variant="empty"
                      title="No records yet"
                      message="Upload a prescription, lab report or scan to start your family history."
                      actionLabel="Upload record"
                      onAction={() => router.push('/upload')}
                    />
                  </View>
                </>
              ) : showColumns ? (
                <View
                  style={[
                    styles.table,
                    { borderColor: colors.folderLine, backgroundColor: colors.surface },
                  ]}>
                  <View
                    style={[
                      styles.tableHeader,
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

                  {recentRecords.map((record, idx) => {
                    const patient = patientsById.get(record.patientId);
                    const patientName = patient?.fullName ?? 'Unknown patient';
                    const inactive = patient?.status === 'inactive';
                    const categoryLabel = RECORD_CATEGORY_LABELS[record.category];
                    const dateParts = formatDateColumnParts(record.recordDate);
                    const isLast = idx === recentRecords.length - 1;

                    return (
                      <Pressable
                        key={record.id}
                        accessibilityRole="button"
                        accessibilityLabel={`${record.title}, ${patientName}${inactive ? ', Inactive' : ''}, ${categoryLabel}, ${formatDate(record.recordDate)}`}
                        onPress={() => router.push(ROUTES.record(record.id))}
                        style={(state) => {
                          const hovered = (state as { hovered?: boolean }).hovered ?? false;
                          return [
                            styles.tableRow,
                            {
                              minHeight: Layout.tableRowMinHeight,
                              backgroundColor:
                                hovered || state.pressed ? colors.primarySoft : colors.surface,
                              borderBottomColor: colors.line,
                              borderBottomWidth: isLast ? 0 : BorderWidth.hairline,
                            },
                            Platform.OS === 'web' ? styles.rowWebCursor : undefined,
                          ];
                        }}>
                        <View style={styles.colDate}>
                          <AppText variant="dateDay" tabularNums style={styles.dateDay}>
                            {dateParts.day}
                          </AppText>
                          <AppText variant="small" color="muted" tabularNums style={styles.dateSub}>
                            {dateParts.shortMonth}
                          </AppText>
                          <AppText variant="small" color="muted" tabularNums style={styles.dateSub}>
                            {dateParts.year}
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
              ) : (
                <>
                  <FolderStrip squareTopLeft={validPatientTab === 'all'} />
                  <View
                    style={[
                      styles.panelAttached,
                      { backgroundColor: colors.surface, borderColor: colors.line },
                    ]}>
                    {recentRecords.map((record, idx) => {
                      const patient = patientsById.get(record.patientId);
                      return (
                        <RecordRow
                          key={record.id}
                          record={record}
                          patientName={patient?.fullName ?? 'Unknown patient'}
                          patientInactive={patient?.status === 'inactive'}
                          showYear
                          isLast={idx === recentRecords.length - 1}
                          onPress={() => router.push(ROUTES.record(record.id))}
                        />
                      );
                    })}
                  </View>
                </>
              )}
            </View>
          </View>

          <View style={isExpandedOrUp ? styles.familyCol : styles.fullWidth}>
            <View style={styles.sectionHeader}>
              <AppText variant="title2" headingLevel={2}>
                Family
              </AppText>
              <Pressable accessibilityRole="link" onPress={() => router.push(ROUTES.patients)}>
                <AppText variant="bodyStrong" color="primary">
                  Manage patients
                </AppText>
              </Pressable>
            </View>

            <View
              style={[
                styles.panel,
                { backgroundColor: colors.surface, borderColor: colors.line },
              ]}>
              {activePatients.map((patient, idx) => {
                const stats = getPatientRecordStats(patient.id, records);
                return (
                  <PatientRow
                    key={patient.id}
                    patient={patient}
                    recordCount={stats.count}
                    latestRecordDate={stats.latestDate}
                    isLast={idx === activePatients.length - 1}
                    onPress={() => router.push(ROUTES.patient(patient.id))}
                  />
                );
              })}
            </View>
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  columns: {
    gap: Space.xl,
  },
  columnsWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.xxl,
  },
  recordsCol: {
    flex: 1,
    minWidth: 0,
    gap: Space.md,
  },
  familyCol: {
    width: Layout.homeFamilyWidth,
    flexShrink: 0,
    gap: Space.md,
  },
  fullWidth: {
    width: '100%',
    gap: Space.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Space.md,
    flexWrap: 'wrap',
  },
  folderSection: {
    width: '100%',
  },
  emptyGap: {
    marginTop: Space.md,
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
  dateSub: {
    includeFontPadding: false,
    lineHeight: 16,
  },
  colRecord: {
    flex: 1,
    minWidth: 160,
    justifyContent: 'center',
  },
  colPatient: {
    width: 148,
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
    width: 132,
    flexShrink: 0,
  },
  panel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    overflow: 'hidden',
  },
  panelAttached: {
    borderLeftWidth: BorderWidth.hairline,
    borderRightWidth: BorderWidth.hairline,
    borderBottomWidth: BorderWidth.hairline,
    borderTopWidth: 0,
    borderBottomLeftRadius: Radius.panel,
    borderBottomRightRadius: Radius.panel,
    overflow: 'hidden',
  },
});
