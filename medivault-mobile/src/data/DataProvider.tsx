import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { InMemoryDataRepository } from '@/data/repository';
import {
  createInitialPatients,
  createInitialRecords,
  SAMPLE_ACCOUNT,
} from '@/data/sample-data';
import type {
  AccountHolder,
  MedicalRecord,
  NewPatientInput,
  NewRecordInput,
  Patient,
} from '@/data/types';

export type NoticeTone = 'success' | 'error' | 'info';

export type NoticeItem = {
  id: number;
  message: string;
  tone: NoticeTone;
};

type DataContextValue = {
  /**
   * Preview-only in-memory flag used to guard `(app)` routes.
   * THIS IS NOT SECURITY. Real authentication and backend authorization
   * will be implemented in a later phase.
   */
  isPreviewSession: boolean;
  enterPreviewSession: () => void;
  signOutAndReset: () => Promise<void>;
  account: AccountHolder;
  patients: Patient[];
  activePatients: Patient[];
  inactivePatients: Patient[];
  records: MedicalRecord[];
  addPatient: (input: NewPatientInput) => Promise<Patient>;
  updatePatient: (id: string, input: NewPatientInput) => Promise<Patient>;
  deactivatePatient: (id: string) => Promise<Patient>;
  addRecord: (input: NewRecordInput) => Promise<MedicalRecord>;
  deleteRecord: (id: string) => Promise<void>;
  notice: NoticeItem | null;
  showNotice: (message: string, tone?: NoticeTone) => void;
  dismissNotice: () => void;
};

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: PropsWithChildren) {
  const repoRef = useRef<InMemoryDataRepository | null>(null);
  if (!repoRef.current) {
    repoRef.current = new InMemoryDataRepository();
  }

  // NOT SECURITY: in-memory preview gate only; resets on reload.
  const [isPreviewSession, setIsPreviewSession] = useState(false);
  const [account, setAccount] = useState<AccountHolder>(SAMPLE_ACCOUNT);
  const [patients, setPatients] = useState<Patient[]>(() => createInitialPatients());
  const [records, setRecords] = useState<MedicalRecord[]>(() => createInitialRecords());
  const [notice, setNotice] = useState<NoticeItem | null>(null);
  const noticeIdRef = useRef(0);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearNoticeTimer = useCallback(() => {
    if (noticeTimerRef.current) {
      clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearNoticeTimer();
    };
  }, [clearNoticeTimer]);

  const dismissNotice = useCallback(() => {
    clearNoticeTimer();
    setNotice(null);
  }, [clearNoticeTimer]);

  const showNotice = useCallback(
    (message: string, tone: NoticeTone = 'info') => {
      clearNoticeTimer();
      noticeIdRef.current += 1;
      const id = noticeIdRef.current;
      setNotice({ id, message, tone });
      if (tone === 'success') {
        noticeTimerRef.current = setTimeout(() => {
          setNotice((current) => (current?.id === id ? null : current));
        }, 5000);
      }
    },
    [clearNoticeTimer]
  );

  const syncFromRepo = useCallback(async () => {
    const repo = repoRef.current;
    if (!repo) return;
    const [nextAccount, nextPatients, nextRecords] = await Promise.all([
      repo.getAccount(),
      repo.listPatients(),
      repo.listRecords(),
    ]);
    setAccount(nextAccount);
    setPatients(nextPatients);
    setRecords(nextRecords);
  }, []);

  const enterPreviewSession = useCallback(() => {
    setIsPreviewSession(true);
  }, []);

  const signOutAndReset = useCallback(async () => {
    const repo = repoRef.current;
    if (repo) {
      await repo.reset();
      await syncFromRepo();
    }
    dismissNotice();
    setIsPreviewSession(false);
  }, [dismissNotice, syncFromRepo]);

  const addPatient = useCallback(
    async (input: NewPatientInput) => {
      const repo = repoRef.current;
      if (!repo) throw new Error('Repository unavailable.');
      const created = await repo.addPatient(input);
      await syncFromRepo();
      return created;
    },
    [syncFromRepo]
  );

  const updatePatient = useCallback(
    async (id: string, input: NewPatientInput) => {
      const repo = repoRef.current;
      if (!repo) throw new Error('Repository unavailable.');
      const updated = await repo.updatePatient(id, input);
      await syncFromRepo();
      return updated;
    },
    [syncFromRepo]
  );

  const deactivatePatient = useCallback(
    async (id: string) => {
      const repo = repoRef.current;
      if (!repo) throw new Error('Repository unavailable.');
      const updated = await repo.deactivatePatient(id);
      await syncFromRepo();
      return updated;
    },
    [syncFromRepo]
  );

  const addRecord = useCallback(
    async (input: NewRecordInput) => {
      const repo = repoRef.current;
      if (!repo) throw new Error('Repository unavailable.');
      const created = await repo.addRecord(input);
      await syncFromRepo();
      return created;
    },
    [syncFromRepo]
  );

  const deleteRecord = useCallback(
    async (id: string) => {
      const repo = repoRef.current;
      if (!repo) throw new Error('Repository unavailable.');
      await repo.deleteRecord(id);
      await syncFromRepo();
    },
    [syncFromRepo]
  );

  const activePatients = useMemo(
    () => patients.filter((p) => p.status === 'active'),
    [patients]
  );
  const inactivePatients = useMemo(
    () => patients.filter((p) => p.status === 'inactive'),
    [patients]
  );

  const value = useMemo<DataContextValue>(
    () => ({
      isPreviewSession,
      enterPreviewSession,
      signOutAndReset,
      account,
      patients,
      activePatients,
      inactivePatients,
      records,
      addPatient,
      updatePatient,
      deactivatePatient,
      addRecord,
      deleteRecord,
      notice,
      showNotice,
      dismissNotice,
    }),
    [
      account,
      activePatients,
      addPatient,
      addRecord,
      deactivatePatient,
      deleteRecord,
      dismissNotice,
      enterPreviewSession,
      inactivePatients,
      isPreviewSession,
      notice,
      patients,
      records,
      showNotice,
      signOutAndReset,
      updatePatient,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used inside DataProvider');
  }
  return ctx;
}
