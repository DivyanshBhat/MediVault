import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { DetailList } from '@/components/ui/DetailList';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useData } from '@/data/DataProvider';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { BorderWidth, Layout, Radius, Space, useAppTheme, type ThemePreference } from '@/theme';

const THEME_OPTIONS: readonly { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function AccountScreen() {
  useDocumentTitle('Account, MediVault');
  const router = useRouter();
  const { colors, preference, setPreference } = useAppTheme();
  const { account, signOutAndReset } = useData();

  const handleSignOut = async () => {
    await signOutAndReset();
    router.replace('/sign-in');
  };

  return (
    <Screen maxWidth={Layout.maxWidth.reading}>
      <ScreenHeader title="Account" />

      <View style={styles.section}>
        <AppText variant="title2" headingLevel={2}>
          Profile
        </AppText>
        <View
          style={[
            styles.panel,
            styles.panelPadded,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}>
          <DetailList
            items={[
              { label: 'Name', value: account.fullName },
              { label: 'Email', value: account.email },
              { label: 'Plan', value: account.planLabel },
            ]}
          />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="title2" headingLevel={2}>
          Appearance
        </AppText>
        <View
          style={[
            styles.panel,
            styles.panelBox,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}>
          <SegmentedControl
            options={THEME_OPTIONS}
            value={preference}
            onChange={setPreference}
            accessibilityLabel="Appearance theme"
          />
          <AppText variant="small" color="muted">
            Theme choice is kept in memory only and resets when the app reloads.
          </AppText>
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="title2" headingLevel={2}>
          Settings
        </AppText>
        <View
          style={[
            styles.panel,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}>
          <LinkRow
            icon="lock-simple"
            label="Security"
            onPress={() => router.push('/account/security')}
          />
          <LinkRow
            icon="info"
            label="Privacy information"
            onPress={() => router.push('/account/privacy')}
            isLast
          />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="title2" headingLevel={2}>
          Sessions
        </AppText>
        <View
          style={[
            styles.panel,
            styles.panelBox,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}>
          <AppText variant="bodyStrong">This device</AppText>
          <AppText variant="small" color="muted">
            Other sessions will be listed once sign-in is connected. Signing out resets the sample
            data and returns to sign in.
          </AppText>
          <Button
            label="Sign out"
            icon="sign-out"
            variant="secondary"
            onPress={handleSignOut}
          />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="title2" headingLevel={2}>
          Legal
        </AppText>
        <View
          style={[
            styles.panel,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}>
          <LinkRow
            label="Terms of Service"
            onPress={() => router.push('/legal/terms')}
          />
          <LinkRow
            label="Privacy Policy"
            onPress={() => router.push('/legal/privacy-policy')}
            isLast
          />
        </View>
      </View>
    </Screen>
  );
}

type LinkRowProps = {
  label: string;
  icon?: 'lock-simple' | 'info';
  isLast?: boolean;
  onPress: () => void;
};

function LinkRow({ label, icon, isLast = false, onPress }: LinkRowProps) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      style={(state) => {
        const hovered = (state as { hovered?: boolean }).hovered ?? false;
        return [
          styles.linkRow,
          {
            minHeight: Layout.minTouchTarget,
            backgroundColor: hovered || state.pressed ? colors.primarySoft : colors.surface,
            borderBottomColor: colors.line,
            borderBottomWidth: isLast ? 0 : BorderWidth.hairline,
          },
        ];
      }}>
      <View style={styles.linkLeft}>
        {icon ? <Icon name={icon} size={20} color="muted" /> : null}
        <AppText variant="bodyStrong">{label}</AppText>
      </View>
      <Icon name="caret-right" size={20} color="muted" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Space.sm,
  },
  panel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    overflow: 'hidden',
  },
  panelPadded: {
    paddingHorizontal: Space.lg,
    paddingVertical: Space.xs,
  },
  panelBox: {
    padding: Space.lg,
    gap: Space.md,
    alignItems: 'flex-start',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
  },
  linkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
});
