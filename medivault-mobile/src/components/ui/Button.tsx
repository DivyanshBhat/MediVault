import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, View, type PressableInstance, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { getFocusRingStyle } from '@/components/ui/focus';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Layout, Radius, Space, useAppTheme, type ThemeColor } from '@/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger' | 'dangerQuiet';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  busy?: boolean;
  busyLabel?: string;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
};

export const Button = forwardRef<PressableInstance, ButtonProps>(function Button(
  {
    label,
    onPress,
    variant = 'secondary',
    icon,
    disabled = false,
    busy = false,
    busyLabel,
    fullWidth = false,
    accessibilityLabel,
    style,
  },
  ref
) {
  const { colors } = useAppTheme();
  const { controlHeight } = useLayout();
  const [focused, setFocused] = useState(false);

  const isDisabled = disabled || busy;
  const displayLabel = busy ? (busyLabel ?? label) : label;

  const getVisuals = (pressed: boolean, hovered: boolean) => {
    if (isDisabled) {
      if (variant === 'quiet' || variant === 'dangerQuiet') {
        return {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          borderWidth: 0,
          textColor: 'muted' as ThemeColor,
        };
      }
      return {
        backgroundColor: colors.sunken,
        borderColor: colors.line,
        borderWidth: BorderWidth.hairline,
        textColor: 'muted' as ThemeColor,
      };
    }

    switch (variant) {
      case 'primary':
        return {
          backgroundColor: pressed || hovered ? colors.primaryPressed : colors.primary,
          borderColor: pressed || hovered ? colors.primaryPressed : colors.primary,
          borderWidth: BorderWidth.hairline,
          textColor: 'onPrimary' as ThemeColor,
        };
      case 'danger':
        return {
          backgroundColor: colors.danger,
          borderColor: colors.danger,
          borderWidth: BorderWidth.hairline,
          textColor: 'canvas' as ThemeColor,
        };
      case 'secondary':
        return {
          backgroundColor: pressed || hovered ? colors.primarySoft : colors.surface,
          borderColor: colors.controlLine,
          borderWidth: BorderWidth.hairline,
          textColor: 'ink' as ThemeColor,
        };
      case 'dangerQuiet':
        return {
          backgroundColor: pressed || hovered ? colors.dangerSoft : 'transparent',
          borderColor: 'transparent',
          borderWidth: 0,
          textColor: 'danger' as ThemeColor,
        };
      case 'quiet':
      default:
        return {
          backgroundColor: pressed || hovered ? colors.primarySoft : 'transparent',
          borderColor: 'transparent',
          borderWidth: 0,
          textColor: 'primary' as ThemeColor,
        };
    }
  };

  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? displayLabel}
      accessibilityState={{ disabled: isDisabled, busy }}
      disabled={isDisabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={(state) => {
        const hovered = (state as { hovered?: boolean }).hovered ?? false;
        const v = getVisuals(state.pressed, hovered);
        return [
          styles.base,
          {
            minHeight: Math.max(controlHeight, variant === 'quiet' || variant === 'dangerQuiet' ? Layout.minTouchTarget : controlHeight),
            paddingHorizontal: variant === 'quiet' || variant === 'dangerQuiet' ? Space.sm : Space.lg,
            backgroundColor: v.backgroundColor,
            borderColor: v.borderColor,
            borderWidth: v.borderWidth,
            alignSelf: fullWidth ? 'stretch' : 'flex-start',
          },
          getFocusRingStyle(colors.focus, focused),
          style,
        ];
      }}>
      {(state) => {
        const hovered = (state as { hovered?: boolean }).hovered ?? false;
        const v = getVisuals(state.pressed, hovered);
        return (
          <View style={styles.content}>
            {icon ? <Icon name={icon} size={20} color={v.textColor} /> : null}
            <AppText variant="bodyStrong" color={v.textColor}>
              {displayLabel}
            </AppText>
          </View>
        );
      }}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.control,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Space.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.sm,
  },
});
