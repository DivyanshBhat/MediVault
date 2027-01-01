import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FolderStrip, FolderTabs } from '@/components/patients/FolderTabs';
import { RecordDetailContent } from '@/components/records/RecordDetailContent';
import { RecordRow } from '@/components/records/RecordRow';
import { RecordTable } from '@/components/records/RecordTable';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SelectField } from '@/components/ui/SelectField';
import { StateBlock } from '@/components/ui/StateBlock';
import { useData } from '@/data/DataProvider';
import type { MedicalRecord, RecordCategory } from '@/data/types';
import {
  getPatientTabLabels,
  groupRecordsByMonth,
  RECORD_CATEGORY_OPTIONS,
} from '@/lib/format';
import { ROUTES } from '@/lib/routes';
import { useDevState } from '@/lib/useDevState';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

const CATEGORY_FILTER_OPTIONS = [
  { value: 'all', label: 'All categories' },
  ...RECORD_CATEGORY_OPTIONS,
];

const ORDER_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
] as const;

export default function RecordsScreen() {
  useDocumentTitle('Records, MediVault');
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isCompact, isExpandedOrUp, isWide } = useLayout();
  const { patients, activePatients, records } = useData();
  const devState = useDevState();

  const params = useLocalSearchParams<{
    patient?: string;
    category?: string;
    order?: string;
    record?: string;
  }>();

  const activePatientTab =
    params.patient && activePatients.some((p) => p.id === params.patient)
      ? params.patient
      : 'all';
  const activeCategory =
    params.category && RECORD_CATEGORY_OPTIONS.some((c) => c.value === params.category)
      ? (params.category as RecordCategory)
      : 'all';
  const activeOrder: 'newest' | 'oldest' = params.order === 'oldest' ? 'oldest' : 'newest';
  const selectedRecordId = params.record ?? null;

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

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (activePatientTab !== 'all' && r.patientId !== activePatientTab) return false;
      if (activeCategory !== 'all' && r.category !== activeCategory) return false;
      return true;
    });
  }, [activeCategory, activePatientTab, records]);

  const groups = useMemo(
    () => groupRecordsByMonth(filteredRecords, activeOrder),
    [activeOrder, filteredRecords]
  );

  const selectedRecord = useMemo(
    () => (selectedRecordId ? records.find((r) => r.id === selectedRecordId) ?? null : null),
    [records, selectedRecordId]
  );

  const updateParams = (
    next: Partial<Record<'patient' | 'category' | 'order' | 'record', string | undefined>>
  ) => {
    router.setParams({
      patient: 'patient' in next ? next.patient : params.patient,
      category: 'category' in next ? next.category : params.category,
      order: 'order' in next ? next.order : params.order,
      record: 'record' in next ? next.record : params.record,
    });
  };

  const clearFilters = () => {
    router.setParams({
      patient: undefined,
      category: undefined,
      order: undefined,
      record: undefined,
    });
  };

  const handleSelectRecord = (record: MedicalRecord) => {
    if (isWide) {
      updateParams({ record: record.id });
    } else {
      router.push(ROUTES.record(record.id));
    }
  };

  const headerFilters = (
    <View style={[styles.filterRow, isCompact && styles.filterRowCompact]}>
      <View style={isCompact ? styles.filterFieldCompact : styles.filterField}>
        <SelectField
          label="Category"
          options={CATEGORY_FILTER_OPTIONS}
          value={activeCategory}
          onChange={(val) =>
            updateParams({ category: val === 'all' ? undefined : val, record: undefined })
          }
        />
      </View>
      <View style={isCompact ? styles.filterFieldCompact : styles.filterField}>
        <SelectField
          label="Order"
          options={ORDER_OPTIONS}
          value={activeOrder}
          onChange={(val) => updateParams({ order: val === 'newest' ? undefined : val })}
        />
      </View>
    </View>
  );

  if (devState === 'loading') {
    return (
      <Screen>
        <ScreenHeader title="Records" actions={headerFilters} />
        <StateBlock variant="loading" message="Loading records" />
      </Screen>
    );
  }

  if (devState === 'error') {
    return (
      <Screen>
        <ScreenHeader title="Records" actions={headerFilters} />
        <StateBlock
          variant="error"
          message="Records could not be loaded. Try again."
          actionLabel="Try again"
          onAction={() => router.replace(ROUTES.records)}
        />
      </Screen>
    );
  }

  const showDetailPane = isWide && Boolean(selectedRecord);
  const hasRecords = devState !== 'empty' && records.length > 0;
  const hasMatches = hasRecords && filteredRecords.length > 0;

  return (
    <Screen>
      <View style={styles.headerWrap}>
        <ScreenHeader title="Records" actions={headerFilters} />
      </View>

      <View style={[styles.mainLayout, showDetailPane && styles.mainLayoutWide]}>
        <View style={showDetailPane ? styles.listPaneWide : styles.fullWidth}>
          <View style={styles.folderSection}>
            <FolderTabs
              tabs={tabs}
              activeId={activePatientTab}
              onSelect={(id) =>
                updateParams({ patient: id === 'all' ? undefined : id, record: undefined })
              }
              accessibilityLabel="Filter records by patient"
            />

            {hasMatches && isExpandedOrUp ? (
              <RecordTable
                groups={groups}
                patientsById={patientsById}
                selectedId={showDetailPane ? selectedRecordId : null}
                onSelect={handleSelectRecord}
              />
            ) : (
              <FolderStrip squareTopLeft={activePatientTab === 'all'} />
            )}
          </View>

          {!hasRecords ? (
            <StateBlock
              variant="empty"
              title="No records yet"
              message="Upload a prescription, lab report or scan to start building your family file."
              actionLabel="Upload record"
              onAction={() => router.push('/upload')}
            />
          ) : !hasMatches ? (
            <StateBlock
              variant="empty"
              title="No records match these filters"
              message="Try another patient tab or category, or clear the filters to see all records."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          ) : !isExpandedOrUp ? (
            <View style={styles.monthGroups}>
              {groups.map((group) => (
                <View key={group.key} style={styles.monthGroup}>
                  <AppText variant="label" color="muted" headingLevel={2}>
                    {group.heading}
                  </AppText>
                  <View
                    style={[
                      styles.panel,
                      { backgroundColor: colors.surface, borderColor: colors.line },
                    ]}>
                    {group.records.map((record, idx) => {
                      const patient = patientsById.get(record.patientId);
                      return (
                        <RecordRow
                          key={record.id}
                          record={record}
                          patientName={patient?.fullName ?? 'Unknown patient'}
                          patientInactive={patient?.status === 'inactive'}
                          isLast={idx === group.records.length - 1}
                          onPress={() => handleSelectRecord(record)}
                        />
                      );
                    })}
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {showDetailPane && selectedRecord ? (
          <View
            style={[
              styles.detailPane,
              { backgroundColor: colors.surface, borderColor: colors.line },
            ]}>
            <View style={[styles.paneHeader, { borderBottomColor: colors.line }]}>
              <AppText variant="title2" headingLevel={2} style={styles.paneTitle}>
                {selectedRecord.title}
              </AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close detail pane"
                onPress={() => updateParams({ record: undefined })}
                style={styles.paneClose}>
                <Icon name="x" size={20} color="ink" />
              </Pressable>
            </View>

            <Button
              label="Open full record"
              variant="secondary"
              onPress={() => router.push(ROUTES.record(selectedRecord.id))}
            />

            <RecordDetailContent
              record={selectedRecord}
              patient={patientsById.get(selectedRecord.patientId)}
              compactPane
              onDeleted={() => updateParams({ record: undefined })}
            />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    zIndex: 30,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.md,
  },
  filterRowCompact: {
    width: '100%',
    flexWrap: 'wrap',
  },
  filterField: {
    width: 190,
  },
  filterFieldCompact: {
    flex: 1,
    minWidth: 140,
  },
  mainLayout: {
    gap: Space.xl,
  },
  mainLayoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  listPaneWide: {
    flex: 1,
    minWidth: 0,
    gap: Space.xl,
  },
  fullWidth: {
    width: '100%',
    gap: Space.xl,
  },
  folderSection: {
    width: '100%',
    zIndex: 10,
  },
  monthGroups: {
    gap: Space.xl,
  },
  monthGroup: {
    gap: Space.sm,
  },
  panel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    overflow: 'hidden',
  },
  detailPane: {
    width: Layout.detailPaneWidth,
    flexShrink: 0,
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    padding: Space.lg,
    gap: Space.lg,
  },
  paneHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Space.sm,
    paddingBottom: Space.md,
    borderBottomWidth: BorderWidth.hairline,
  },
  paneTitle: {
    flex: 1,
  },
  paneClose: {
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
