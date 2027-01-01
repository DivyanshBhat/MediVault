import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Layout, Space, useAppTheme } from '@/theme';

export type UploadProgressProps = {
  percent: number;
  label?: string;
  onCancel: () => void;
};

export function UploadProgress({
  percent,
  label = 'Uploading document',
  onCancel,
}: UploadProgressProps) {
  const { colors } = useAppTheme();
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderColor: colors.line },
      ]}>
      <View style={styles.header}>
        <AppText variant="bodyStrong">{label}</AppText>
        <AppText variant="meta" color="muted" tabularNums>
          {`${clamped}%`}
        </AppText>
      </View>

      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: clamped }}
        style={[styles.track, { backgroundColor: colors.sunken }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: colors.primary,
            },
          ]}
        />
      </View>

      <Button label="Cancel" variant="secondary" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    padding: Space.xl,
    gap: Space.md,
    alignItems: 'flex-start',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Space.md,
  },
  track: {
    width: '100%',
    height: Layout.progressBarHeight,
    overflow: 'hidden',
  },
  fill: {
    height: Layout.progressBarHeight,
  },
});
