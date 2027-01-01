import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ROUTES } from '@/lib/routes';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

const ITEMS = [
  {
    title: 'Change password',
    status: 'Available after sign-in is connected',
  },
  {
    title: 'Two-step verification',
    status: 'Available after sign-in is connected',
  },
] as const;

export default function SecurityScreen() {
  useDocumentTitle('Security, MediVault');
  const { colors } = useAppTheme();

  return (
    <Screen maxWidth={Layout.maxWidth.reading}>
      <ScreenHeader title="Security" backLabel="Account" backHref={ROUTES.account} />

      <View
        style={[
          styles.panel,
          { backgroundColor: colors.surface, borderColor: colors.line },
        ]}>
        {ITEMS.map((item, idx) => (
          <View
            key={item.title}
            style={[
              styles.row,
              idx < ITEMS.length - 1 && {
                borderBottomWidth: BorderWidth.hairline,
                borderBottomColor: colors.line,
              },
            ]}>
            <AppText variant="bodyStrong">{item.title}</AppText>
            <AppText variant="meta" color="muted">
              {item.status}
            </AppText>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    overflow: 'hidden',
  },
  row: {
    padding: Space.lg,
    gap: Space.xs,
  },
});
