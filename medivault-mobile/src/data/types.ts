export type RecordCategory =
  | 'prescription'
  | 'lab_report'
  | 'scan'
  | 'discharge_summary'
  | 'vaccination'
  | 'other';

export type PatientStatus = 'active' | 'inactive';

export type Patient = {
  id: string;
  fullName: string;
  status: PatientStatus;
  relationship?: string;
  dateOfBirth?: string; // YYYY-MM-DD
  gender?: string;
  bloodGroup?: string;
  notes?: string;
};

export type MedicalRecord = {
  id: string;
  patientId: string;
  title: string;
  category: RecordCategory;
  recordDate: string; // YYYY-MM-DD
  description?: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  addedAt: string; // YYYY-MM-DD
};

export type AccountHolder = {
  fullName: string;
  email: string;
  planLabel: string;
};

export type NewPatientInput = {
  fullName: string;
  relationship?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  notes?: string;
};

export type NewRecordInput = {
  patientId: string;
  title: string;
  category: RecordCategory;
  recordDate: string;
  description?: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
};

export interface DataRepository {
  getAccount(): Promise<AccountHolder>;
  listPatients(): Promise<Patient[]>;
  addPatient(input: NewPatientInput): Promise<Patient>;
  updatePatient(id: string, input: NewPatientInput): Promise<Patient>;
  deactivatePatient(id: string): Promise<Patient>;
  listRecords(): Promise<MedicalRecord[]>;
  addRecord(input: NewRecordInput): Promise<MedicalRecord>;
  deleteRecord(id: string): Promise<void>;
  reset(): Promise<void>;
}
