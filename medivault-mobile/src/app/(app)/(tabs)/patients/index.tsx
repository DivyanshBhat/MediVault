import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PatientRow, PatientTable } from '@/components/patients/PatientRow';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StateBlock } from '@/components/ui/StateBlock';
import { UPLOAD_CONFIG } from '@/config/upload';
import { useData } from '@/data/DataProvider';
import { getPatientRecordStats } from '@/lib/format';
import { ROUTES } from '@/lib/routes';
import { useDevState } from '@/lib/useDevState';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export default function PatientsScreen() {
  useDocumentTitle('Patients, MediVault');
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isExpandedOrUp } = useLayout();
  const { activePatients, inactivePatients, records } = useData();
  const devState = useDevState();
  const [inactiveExpanded, setInactiveExpanded] = useState(false);

  const limit = UPLOAD_CONFIG.freePlanMaxActivePatients;
  const atLimit = activePatients.length >= limit;
  const context = `${activePatients.length} of ${limit} active profiles used`;

  const actions = (
    <Button
      label="Add patient"
      icon="plus"
      variant="primary"
      disabled={atLimit}
      onPress={() => router.push('/patients/new')}
    />
  );

  if (devState === 'loading') {
    return (
      <Screen>
        <ScreenHeader title="Patients" context={context} actions={actions} />
        <StateBlock variant="loading" message="Loading patients" />
      </Screen>
    );
  }

  if (devState === 'error') {
    return (
      <Screen>
        <ScreenHeader title="Patients" context={context} actions={actions} />
        <StateBlock
          variant="error"
          message="Patient profiles could not be loaded. Try again."
          actionLabel="Try again"
          onAction={() => router.replace(ROUTES.patients)}
        />
      </Screen>
    );
  }

  const activeRows = activePatients.map((patient) => {
    const stats = getPatientRecordStats(patient.id, records);
    return {
      patient,
      recordCount: stats.count,
      latestRecordDate: stats.latestDate,
    };
  });

  const inactiveRows = inactivePatients.map((patient) => {
    const stats = getPatientRecordStats(patient.id, records);
    return {
      patient,
      recordCount: stats.count,
      latestRecordDate: stats.latestDate,
    };
  });

  return (
    <Screen>
      <ScreenHeader title="Patients" context={context} actions={actions} />

      {atLimit ? (
        <View
          style={[
            styles.limitNotice,
            { backgroundColor: colors.warningSoft, borderColor: colors.warning },
          ]}>
          <Icon name="info" size={20} color="warning" />
          <AppText variant="body" color="warning" style={styles.noticeText}>
            The free plan includes up to three active patient profiles. Deactivate a profile to add
            another.
          </AppText>
        </View>
      ) : null}

      {devState === 'empty' || activeRows.length === 0 ? (
        <StateBlock
          variant="empty"
          title="No active patient profiles"
          message="Add a family member to organise their prescriptions, lab reports and scans."
          actionLabel="Add patient"
          onAction={() => router.push('/patients/new')}
        />
      ) : isExpandedOrUp ? (
        <PatientTable rows={activeRows} onSelect={(id) => router.push(ROUTES.patient(id))} />
      ) : (
        <View
          style={[
            styles.panel,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}>
          {activeRows.map((item, idx) => (
            <PatientRow
              key={item.patient.id}
              patient={item.patient}
              recordCount={item.recordCount}
              latestRecordDate={item.latestRecordDate}
              isLast={idx === activeRows.length - 1}
              onPress={() => router.push(ROUTES.patient(item.patient.id))}
            />
          ))}
        </View>
      )}

      {inactiveRows.length > 0 ? (
        <View style={styles.inactiveSection}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: inactiveExpanded }}
            accessibilityLabel={`Inactive, ${inactiveRows.length}`}
            onPress={() => setInactiveExpanded((prev) => !prev)}
            style={styles.inactiveHeader}>
            <Icon
              name={inactiveExpanded ? 'caret-down' : 'caret-right'}
              size={20}
              color="muted"
            />
            <AppText variant="title2" color="muted" headingLevel={2} tabularNums>
              {`Inactive (${inactiveRows.length})`}
            </AppText>
          </Pressable>

          {inactiveExpanded ? (
            isExpandedOrUp ? (
              <PatientTable rows={inactiveRows} onSelect={(id) => router.push(ROUTES.patient(id))} />
            ) : (
              <View
                style={[
                  styles.panel,
                  { backgroundColor: colors.surface, borderColor: colors.line },
                ]}>
                {inactiveRows.map((item, idx) => (
                  <PatientRow
                    key={item.patient.id}
                    patient={item.patient}
                    recordCount={item.recordCount}
                    latestRecordDate={item.latestRecordDate}
                    isLast={idx === inactiveRows.length - 1}
                    onPress={() => router.push(ROUTES.patient(item.patient.id))}
                  />
                ))}
              </View>
            )
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  limitNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.sm,
    padding: Space.lg,
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
  },
  noticeText: {
    flex: 1,
  },
  panel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    overflow: 'hidden',
  },
  inactiveSection: {
    gap: Space.md,
  },
  inactiveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    alignSelf: 'flex-start',
    minHeight: Layout.minTouchTarget,
    paddingRight: Space.md,
  },
});
