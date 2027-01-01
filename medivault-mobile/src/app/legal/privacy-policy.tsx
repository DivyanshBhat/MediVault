import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useData } from '@/data/DataProvider';
import { ROUTES } from '@/lib/routes';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

const SECTION_HEADINGS = [
  'Data collected',
  'Use',
  'Storage',
  'Retention',
  'Deletion',
  'Contact',
] as const;

export default function PrivacyPolicyScreen() {
  useDocumentTitle('Privacy Policy, MediVault');
  const { colors } = useAppTheme();
  const { isPreviewSession } = useData();

  return (
    <Screen maxWidth={Layout.maxWidth.reading} withBottomNavPadding={false}>
      <ScreenHeader
        title="Privacy Policy"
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

      <View
        style={[
          styles.sections,
          { backgroundColor: colors.surface, borderColor: colors.line },
        ]}>
        {SECTION_HEADINGS.map((heading, idx) => (
          <View
            key={heading}
            style={[
              styles.sectionRow,
              idx < SECTION_HEADINGS.length - 1 && {
                borderBottomWidth: BorderWidth.hairline,
                borderBottomColor: colors.line,
              },
            ]}>
            <AppText variant="title2" headingLevel={2}>
              {heading}
            </AppText>
          </View>
        ))}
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
  sections: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
  },
  sectionRow: {
    padding: Space.lg,
  },
});
