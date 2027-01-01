import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useData } from '@/data/DataProvider';
import { ROUTES } from '@/lib/routes';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export default function TermsScreen() {
  useDocumentTitle('Terms of Service, MediVault');
  const { colors } = useAppTheme();
  const { isPreviewSession } = useData();

  return (
    <Screen maxWidth={Layout.maxWidth.reading} withBottomNavPadding={false}>
      <ScreenHeader
        title="Terms of Service"
        backLabel={isPreviewSession ? 'Account' : 'Sign in'}
        backHref={isPreviewSession ? ROUTES.account : ROUTES.signIn}
      />

      <View
        style={[
          styles.notice,
          { backgroundColor: colors.warningSoft, borderColor: colors.warning },
        ]}>
        <Icon name="info" size={20} color="warning" />
        <AppText variant="body" color="warning" style={styles.noticeText}>
          Placeholder. Legally reviewed text is required before release.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.sm,
    padding: Space.lg,
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
  },
  noticeText: {
    flex: 1,
  },
});
