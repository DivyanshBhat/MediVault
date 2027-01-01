import { useLocalSearchParams, useRouter } from 'expo-router';

import { PatientForm } from '@/components/patients/PatientForm';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StateBlock } from '@/components/ui/StateBlock';
import { useData } from '@/data/DataProvider';
import { ROUTES } from '@/lib/routes';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { Layout } from '@/theme';

export default function EditPatientScreen() {
  const router = useRouter();
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const { patients, updatePatient, showNotice } = useData();

  const patient = patients.find((p) => p.id === patientId);
  useDocumentTitle(patient ? `Edit ${patient.fullName}, MediVault` : 'Edit patient, MediVault');

  if (!patient) {
    return (
      <Screen maxWidth={Layout.maxWidth.form}>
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

  if (patient.status === 'inactive') {
    return (
      <Screen maxWidth={Layout.maxWidth.form}>
        <ScreenHeader
          title={patient.fullName}
          backLabel={patient.fullName}
          backHref={ROUTES.patient(patient.id)}
        />
        <StateBlock
          variant="empty"
          title="This profile is inactive"
          message="Inactive profiles are read only and cannot be edited."
          actionLabel="Back to profile"
          onAction={() => router.replace(ROUTES.patient(patient.id))}
        />
      </Screen>
    );
  }

  return (
    <Screen maxWidth={Layout.maxWidth.form}>
      <ScreenHeader
        title="Edit patient"
        backLabel={patient.fullName}
        backHref={ROUTES.patient(patient.id)}
      />
      <PatientForm
        initial={patient}
        submitLabel="Save changes"
        onCancel={() => router.back()}
        onSubmit={async (input) => {
          const updated = await updatePatient(patient.id, input);
          showNotice(`${updated.fullName}’s profile updated.`, 'success');
          router.replace(ROUTES.patient(updated.id));
        }}
      />
    </Screen>
  );
}
