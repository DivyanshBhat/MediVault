import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { BorderWidth, Radius, Space, useAppTheme } from '@/theme';

export type StateBlockProps =
  | {
      variant: 'loading';
      message: string;
    }
  | {
      variant: 'empty';
      title: string;
      message: string;
      actionLabel?: string;
      onAction?: () => void;
    }
  | {
      variant: 'error';
      title?: string;
      message: string;
      actionLabel?: string;
      onAction?: () => void;
    };

export function StateBlock(props: StateBlockProps) {
  const { colors } = useAppTheme();
  const [showSpinner, setShowSpinner] = useState(false);

  useEffect(() => {
    if (props.variant !== 'loading') {
      setShowSpinner(false);
      return;
    }
    const timer = setTimeout(() => setShowSpinner(true), 300);
    return () => clearTimeout(timer);
  }, [props.variant]);

  if (props.variant === 'loading') {
    if (!showSpinner) return null;
    return (
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.panel,
          styles.loadingPanel,
          { backgroundColor: colors.surface, borderColor: colors.line },
        ]}>
        <ActivityIndicator size="small" color={colors.primary} />
        <AppText variant="body" color="muted">
          {props.message}
        </AppText>
      </View>
    );
  }

  if (props.variant === 'error') {
    return (
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.panel,
          { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
        ]}>
        <View style={styles.errorHeading}>
          <Icon name="warning-circle" size={20} color="danger" />
          <AppText variant="title2" color="danger" headingLevel={2}>
            {props.title ?? 'Something went wrong'}
          </AppText>
        </View>
        <AppText variant="body" color="danger">
          {props.message}
        </AppText>
        {props.actionLabel && props.onAction ? (
          <Button label={props.actionLabel} variant="secondary" onPress={props.onAction} />
        ) : null}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: colors.surface, borderColor: colors.line },
      ]}>
      <AppText variant="title2" headingLevel={2}>
        {props.title}
      </AppText>
      <AppText variant="body" color="muted">
        {props.message}
      </AppText>
      {props.actionLabel && props.onAction ? (
        <Button label={props.actionLabel} variant="primary" onPress={props.onAction} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    padding: Space.xl,
    gap: Space.md,
    alignItems: 'flex-start',
  },
  loadingPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  errorHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
  },
});
