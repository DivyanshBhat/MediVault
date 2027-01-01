/**
 * Provisional V1 upload limits.
 * The backend repository has not yet finalised allowed formats or size caps.
 */
export const UPLOAD_CONFIG = {
  maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB
  allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png'] as const,
  allowedExtensionsLabel: 'PDF, JPG, PNG',
  maxFileSizeLabel: '10 MB',
  simulatedDurationMs: 3000,
  freePlanMaxActivePatients: 3,
} as const;

export type SampleDocumentOption = {
  id: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  note?: string;
  simulateFailure?: boolean;
};

/**
 * Synthetic sample documents for the simulated upload flow.
 * No real files are opened, uploaded or stored.
 */
export const SAMPLE_DOCUMENTS: readonly SampleDocumentOption[] = [
  {
    id: 'sample-blood-test',
    fileName: 'blood-test-dec-2026.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: 420 * 1024,
  },
  {
    id: 'sample-prescription',
    fileName: 'prescription-photo.jpg',
    mimeType: 'image/jpeg',
    fileSizeBytes: Math.round(1.2 * 1024 * 1024),
  },
  {
    id: 'sample-large-scan',
    fileName: 'full-body-scan.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: Math.round(12.4 * 1024 * 1024),
    note: 'Too large',
  },
  {
    id: 'sample-unsupported',
    fileName: 'notes.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    fileSizeBytes: 140 * 1024,
    note: 'Unsupported type',
  },
  {
    id: 'sample-drop-test',
    fileName: 'connection-drop-test.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: 300 * 1024,
    note: 'Upload fails',
    simulateFailure: true,
  },
];
