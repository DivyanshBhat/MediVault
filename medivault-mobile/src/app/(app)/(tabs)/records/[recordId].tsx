import { useLocalSearchParams, useRouter } from 'expo-router';

import { RecordDetailContent } from '@/components/records/RecordDetailContent';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StateBlock } from '@/components/ui/StateBlock';
import { useData } from '@/data/DataProvider';
import { ROUTES } from '@/lib/routes';
import { useDevState } from '@/lib/useDevState';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

export default function RecordDetailScreen() {
  const router = useRouter();
  const { recordId } = useLocalSearchParams<{ recordId: string }>();
  const { records, patients } = useData();
  const devState = useDevState();

  const record = records.find((r) => r.id === recordId);
  const patient = record ? patients.find((p) => p.id === record.patientId) : undefined;

  useDocumentTitle(record ? `${record.title}, MediVault` : 'Record, MediVault');

  if (devState === 'loading') {
    return (
      <Screen>
        <ScreenHeader title="Record" backLabel="Records" backHref={ROUTES.records} />
        <StateBlock variant="loading" message="Opening document" />
      </Screen>
    );
  }

  if (devState === 'error') {
    return (
      <Screen>
        <ScreenHeader title="Record" backLabel="Records" backHref={ROUTES.records} />
        <StateBlock
          variant="error"
          message="This record could not be loaded. Try again."
          actionLabel="Try again"
          onAction={() => router.replace(recordId ? ROUTES.record(recordId) : ROUTES.records)}
        />
      </Screen>
    );
  }

  if (devState === 'empty' || !record) {
    return (
      <Screen>
        <ScreenHeader title="Record not found" backLabel="Records" backHref={ROUTES.records} />
        <StateBlock
          variant="empty"
          title="Record not found"
          message="This record may have been removed from sample data."
          actionLabel="Back to Records"
          onAction={() => router.replace(ROUTES.records)}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title={record.title} backLabel="Records" backHref={ROUTES.records} />
      <RecordDetailContent record={record} patient={patient} />
    </Screen>
  );
}
