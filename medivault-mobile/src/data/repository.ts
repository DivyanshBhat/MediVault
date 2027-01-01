import { UPLOAD_CONFIG } from '@/config/upload';
import {
  createInitialPatients,
  createInitialRecords,
  SAMPLE_ACCOUNT,
} from '@/data/sample-data';
import type {
  AccountHolder,
  DataRepository,
  MedicalRecord,
  NewPatientInput,
  NewRecordInput,
  Patient,
} from '@/data/types';
import { getTodayParts, toDateOnlyString } from '@/lib/format';

/**
 * In-memory repository holding synthetic sample data.
 * Designed around async methods so a FastAPI client can replace it later.
 * Makes no network calls and persists nothing.
 */
export class InMemoryDataRepository implements DataRepository {
  private account: AccountHolder = { ...SAMPLE_ACCOUNT };
  private patients: Patient[] = createInitialPatients();
  private records: MedicalRecord[] = createInitialRecords();
  private nextId = 100;

  async getAccount(): Promise<AccountHolder> {
    return { ...this.account };
  }

  async listPatients(): Promise<Patient[]> {
    return this.patients.map((p) => ({ ...p }));
  }

  async addPatient(input: NewPatientInput): Promise<Patient> {
    const activeCount = this.patients.filter((p) => p.status === 'active').length;
    if (activeCount >= UPLOAD_CONFIG.freePlanMaxActivePatients) {
      throw new Error(
        'The free plan includes up to three active patient profiles. Deactivate a profile to add another.'
      );
    }
    this.nextId += 1;
    const patient: Patient = {
      id: `pat-${this.nextId}`,
      fullName: input.fullName.trim(),
      status: 'active',
      relationship: input.relationship?.trim() || undefined,
      dateOfBirth: input.dateOfBirth || undefined,
      gender: input.gender || undefined,
      bloodGroup: input.bloodGroup || undefined,
      notes: input.notes?.trim() || undefined,
    };
    this.patients = [...this.patients, patient];
    return { ...patient };
  }

  async updatePatient(id: string, input: NewPatientInput): Promise<Patient> {
    const existing = this.patients.find((p) => p.id === id);
    if (!existing) throw new Error('Patient not found.');
    const updated: Patient = {
      ...existing,
      fullName: input.fullName.trim(),
      relationship: input.relationship?.trim() || undefined,
      dateOfBirth: input.dateOfBirth || undefined,
      gender: input.gender || undefined,
      bloodGroup: input.bloodGroup || undefined,
      notes: input.notes?.trim() || undefined,
    };
    this.patients = this.patients.map((p) => (p.id === id ? updated : p));
    return { ...updated };
  }

  async deactivatePatient(id: string): Promise<Patient> {
    const existing = this.patients.find((p) => p.id === id);
    if (!existing) throw new Error('Patient not found.');
    const updated: Patient = { ...existing, status: 'inactive' };
    this.patients = this.patients.map((p) => (p.id === id ? updated : p));
    return { ...updated };
  }

  async listRecords(): Promise<MedicalRecord[]> {
    return this.records.map((r) => ({ ...r }));
  }

  async addRecord(input: NewRecordInput): Promise<MedicalRecord> {
    const patient = this.patients.find((p) => p.id === input.patientId);
    if (!patient || patient.status !== 'active') {
      throw new Error('Choose an active patient profile.');
    }
    this.nextId += 1;
    const record: MedicalRecord = {
      id: `rec-${this.nextId}`,
      patientId: input.patientId,
      title: input.title.trim(),
      category: input.category,
      recordDate: input.recordDate,
      description: input.description?.trim() || undefined,
      fileName: input.fileName,
      mimeType: input.mimeType,
      fileSizeBytes: input.fileSizeBytes,
      addedAt: toDateOnlyString(getTodayParts()),
    };
    this.records = [record, ...this.records];
    return { ...record };
  }

  async deleteRecord(id: string): Promise<void> {
    this.records = this.records.filter((r) => r.id !== id);
  }

  async reset(): Promise<void> {
    this.account = { ...SAMPLE_ACCOUNT };
    this.patients = createInitialPatients();
    this.records = createInitialRecords();
    this.nextId = 100;
  }
}
