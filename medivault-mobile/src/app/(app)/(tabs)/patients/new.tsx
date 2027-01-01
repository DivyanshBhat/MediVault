import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PatientForm } from '@/components/patients/PatientForm';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { UPLOAD_CONFIG } from '@/config/upload';
import { useData } from '@/data/DataProvider';
import { ROUTES } from '@/lib/routes';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export default function NewPatientScreen() {
  useDocumentTitle('Add patient, MediVault');
  const router = useRouter();
  const { colors } = useAppTheme();
  const { activePatients, addPatient, showNotice } = useData();

  const atLimit = activePatients.length >= UPLOAD_CONFIG.freePlanMaxActivePatients;

  return (
    <Screen maxWidth={Layout.maxWidth.form}>
      <ScreenHeader title="Add patient" backLabel="Patients" backHref={ROUTES.patients} />

      {atLimit ? (
        <View
          style={[
            styles.limitPanel,
            { backgroundColor: colors.warningSoft, borderColor: colors.warning },
          ]}>
          <View style={styles.limitRow}>
            <Icon name="info" size={20} color="warning" />
            <AppText variant="body" color="warning" style={styles.limitText}>
              The free plan includes up to three active patient profiles. Deactivate a profile to
              add another.
            </AppText>
          </View>
          <Button
            label="Back to Patients"
            variant="secondary"
            onPress={() => router.replace(ROUTES.patients)}
          />
        </View>
      ) : (
        <PatientForm
          submitLabel="Add patient"
          onCancel={() => router.back()}
          onSubmit={async (input) => {
            const created = await addPatient(input);
            showNotice(`${created.fullName} added to sample data.`, 'success');
            router.replace(ROUTES.patient(created.id));
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  limitPanel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    padding: Space.xl,
    gap: Space.lg,
    alignItems: 'flex-start',
  },
  limitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.sm,
  },
  limitText: {
    flex: 1,
  },
});
