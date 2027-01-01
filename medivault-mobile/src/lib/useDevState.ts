import { useLocalSearchParams } from 'expo-router';

export type DevPreviewState = 'loading' | 'empty' | 'error' | null;

/**
 * In __DEV__ only, honours `?state=loading|empty|error` so each state can be reviewed.
 */
export function useDevState(): DevPreviewState {
  const params = useLocalSearchParams<{ state?: string }>();
  if (!__DEV__) return null;
  const raw = params.state;
  if (raw === 'loading' || raw === 'empty' || raw === 'error') {
    return raw;
  }
  return null;
}
