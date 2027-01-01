import type { Href } from 'expo-router';

/**
 * Canonical typed route helpers matching Expo Router's generated `.expo/types/router.d.ts`.
 */
export const ROUTES = {
  home: '/' as const satisfies Href,
  signIn: '/sign-in' as const satisfies Href,
  register: '/register' as const satisfies Href,
  forgotPassword: '/forgot-password' as const satisfies Href,
  terms: '/legal/terms' as const satisfies Href,
  privacyPolicy: '/legal/privacy-policy' as const satisfies Href,
  upload: '/upload' as const satisfies Href,
  uploadForPatient: (patientId: string): Href => ({
    pathname: '/upload',
    params: { patient: patientId },
  }),
  records: '/records' as const satisfies Href,
  record: (recordId: string): Href => ({
    pathname: '/records/[recordId]',
    params: { recordId },
  }),
  patients: '/patients' as const satisfies Href,
  newPatient: '/patients/new' as const satisfies Href,
  patient: (patientId: string): Href => ({
    pathname: '/patients/[patientId]',
    params: { patientId },
  }),
  editPatient: (patientId: string): Href => ({
    pathname: '/patients/[patientId]/edit',
    params: { patientId },
  }),
  account: '/account' as const satisfies Href,
  security: '/account/security' as const satisfies Href,
  privacyInfo: '/account/privacy' as const satisfies Href,
} as const;
