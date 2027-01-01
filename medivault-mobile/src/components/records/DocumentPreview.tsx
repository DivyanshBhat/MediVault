import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { formatFileSize, mimeTypeToIcon, mimeTypeToShortLabel } from '@/lib/format';
import { BorderWidth, Radius, Space, useAppTheme } from '@/theme';

export type DocumentPreviewState = 'loading' | 'unavailable' | 'unsupported' | 'failed';

export type DocumentPreviewProps = {
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  state?: DocumentPreviewState;
  onRetry?: () => void;
};

export function DocumentPreview({
  fileName,
  mimeType,
  fileSizeBytes,
  state = 'unavailable',
  onRetry,
}: DocumentPreviewProps) {
  const { colors } = useAppTheme();
  const iconName = mimeTypeToIcon(mimeType);
  const typeLabel = mimeTypeToShortLabel(mimeType);

  let stateMessage = 'Not available in this preview';
  if (state === 'loading') stateMessage = 'Opening document';
  if (state === 'unsupported') stateMessage = 'This file type cannot be previewed here.';
  if (state === 'failed') stateMessage = 'The preview could not be opened.';

  return (
    <View
      style={[
        styles.well,
        {
          backgroundColor: colors.sunken,
          borderColor: colors.line,
        },
      ]}>
      <View style={styles.center}>
        {state === 'loading' ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : state === 'failed' ? (
          <Icon name="warning-circle" size={24} color="danger" />
        ) : (
          <Icon name={iconName} size={24} color="muted" />
        )}

        <AppText variant="bodyStrong" style={styles.fileName}>
          {fileName}
        </AppText>

        <AppText variant="meta" color="muted" tabularNums>
          {`${typeLabel}, ${formatFileSize(fileSizeBytes)}`}
        </AppText>

        <AppText
          variant="body"
          color={state === 'failed' ? 'danger' : 'muted'}
          style={styles.message}>
          {stateMessage}
        </AppText>

        {state === 'failed' && onRetry ? (
          <Button label="Try again" variant="secondary" onPress={onRetry} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  well: {
    width: '100%',
    aspectRatio: 4 / 3,
    minHeight: 240,
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    padding: Space.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    alignItems: 'center',
    gap: Space.sm,
    maxWidth: 360,
  },
  fileName: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginTop: Space.xs,
  },
});
