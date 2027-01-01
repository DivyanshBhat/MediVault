import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { getFocusRingStyle } from '@/components/ui/focus';
import { DECORATIVE_SVG_PROPS, Icon } from '@/components/ui/Icon';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export type CheckboxProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: ReactNode;
  accessibilityLabel: string;
  error?: string | null;
};

export function Checkbox({ checked, onChange, label, accessibilityLabel, error }: CheckboxProps) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ checked }}
        onPress={() => onChange(!checked)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.row,
          { minHeight: Layout.minTouchTarget },
          getFocusRingStyle(colors.focus, focused),
        ]}>
        <View
          style={[
            styles.box,
            {
              backgroundColor: checked ? colors.primary : colors.surface,
              borderColor: error ? colors.danger : checked ? colors.primary : colors.controlLine,
              borderWidth: error ? BorderWidth.strong : BorderWidth.hairline,
            },
          ]}>
          {checked ? (
            <Svg width={14} height={14} viewBox="0 0 16 16" fill="none" {...DECORATIVE_SVG_PROPS}>
              <Path
                d="M3 8.5L6.5 12L13 4.5"
                stroke={colors.onPrimary}
                strokeWidth={2.2}
                strokeLinecap="square"
              />
            </Svg>
          ) : null}
        </View>
        <View style={styles.labelWrap}>
          {typeof label === 'string' ? <AppText variant="body">{label}</AppText> : label}
        </View>
      </Pressable>
      {error ? (
        <View accessibilityLiveRegion="polite" style={styles.errorRow}>
          <Icon name="warning-circle" size={20} color="danger" />
          <AppText variant="small" color="danger" style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Space.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    borderRadius: Radius.control,
    paddingVertical: Space.xs,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: Radius.tag,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  labelWrap: {
    flex: 1,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
  },
  errorText: {
    flex: 1,
  },
});
