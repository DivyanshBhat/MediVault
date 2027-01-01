import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ROUTES } from '@/lib/routes';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export default function PrivacyInfoScreen() {
  useDocumentTitle('Privacy information, MediVault');
  const { colors } = useAppTheme();

  return (
    <Screen maxWidth={Layout.maxWidth.reading}>
      <ScreenHeader title="Privacy information" backLabel="Account" backHref={ROUTES.account} />

      <View
        style={[
          styles.panel,
          { backgroundColor: colors.surface, borderColor: colors.line },
        ]}>
        <AppText variant="body">
          Sample data in this preview stays in memory only. Nothing you type or select is saved to
          a device, sent over a network or shared with any service.
        </AppText>
        <AppText variant="body" color="muted">
          Reloading the app or signing out resets the workspace to its initial sample data.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    padding: Space.xl,
    gap: Space.md,
  },
});
