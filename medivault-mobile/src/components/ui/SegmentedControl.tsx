import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { getFocusRingStyle } from '@/components/ui/focus';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Radius, Space, useAppTheme } from '@/theme';

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

export type SegmentedControlProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  accessibilityLabel: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { colors } = useAppTheme();
  const { controlHeight } = useLayout();
  const [focusedValue, setFocusedValue] = useState<T | null>(null);

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.group,
        {
          borderColor: colors.controlLine,
          backgroundColor: colors.surface,
        },
      ]}>
      {options.map((option, index) => {
        const selected = option.value === value;
        const isLast = index === options.length - 1;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            onFocus={() => setFocusedValue(option.value)}
            onBlur={() => setFocusedValue((prev) => (prev === option.value ? null : prev))}
            style={(state) => {
              const hovered = (state as { hovered?: boolean }).hovered ?? false;
              return [
                styles.segment,
                {
                  minHeight: controlHeight,
                  backgroundColor: selected
                    ? colors.primary
                    : hovered || state.pressed
                      ? colors.primarySoft
                      : colors.surface,
                  borderRightColor: colors.controlLine,
                  borderRightWidth: isLast ? 0 : BorderWidth.hairline,
                },
                getFocusRingStyle(colors.focus, focusedValue === option.value),
              ];
            }}>
            <AppText
              variant="label"
              color={selected ? 'onPrimary' : 'ink'}
              style={styles.segmentLabel}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.control,
    overflow: 'hidden',
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  segment: {
    paddingHorizontal: Space.lg,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 76,
  },
  segmentLabel: {
    textAlign: 'center',
  },
});
