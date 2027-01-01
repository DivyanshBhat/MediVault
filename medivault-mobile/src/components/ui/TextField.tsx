import { forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { getFocusRingStyle } from '@/components/ui/focus';
import { Icon } from '@/components/ui/Icon';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Layout, Radius, Space, Typography, useAppTheme } from '@/theme';

export type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  helperText?: string;
  error?: string | null;
  placeholder?: string;
  secureTextEntry?: boolean;
  multiline?: boolean;
  maxLength?: number;
  showCharCount?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  textContentType?: TextInputProps['textContentType'];
  editable?: boolean;
  inputMode?: TextInputProps['inputMode'];
  insideFolder?: boolean;
  accessibilityLabel?: string;
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: () => void;
};

export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextField(
  {
    label,
    value,
    onChangeText,
    onBlur,
    helperText,
    error,
    placeholder,
    secureTextEntry = false,
    multiline = false,
    maxLength,
    showCharCount = false,
    keyboardType,
    autoCapitalize,
    autoComplete,
    textContentType,
    editable = true,
    inputMode,
    insideFolder = false,
    accessibilityLabel,
    returnKeyType,
    onSubmitEditing,
  },
  ref
) {
  const { colors, fontsLoaded } = useAppTheme();
  const { controlHeight } = useLayout();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const hasError = Boolean(error);
  const borderWidth = hasError || focused ? BorderWidth.strong : BorderWidth.hairline;
  const borderColor = hasError
    ? colors.danger
    : focused
      ? colors.focus
      : insideFolder
        ? colors.folderLine
        : colors.controlLine;

  const paddingAdjust = borderWidth === BorderWidth.strong ? 0 : 1;
  const bodySpec = Typography.body;

  return (
    <View style={styles.wrapper}>
      <AppText variant="label" color={insideFolder ? 'onFolder' : 'ink'}>
        {label}
      </AppText>

      <View
        style={[
          styles.inputBox,
          {
            minHeight: multiline ? 96 : controlHeight,
            backgroundColor: editable ? colors.surface : colors.sunken,
            borderColor,
            borderWidth,
            paddingHorizontal: Space.md + paddingAdjust,
            paddingVertical: multiline ? Space.sm + paddingAdjust : paddingAdjust,
          },
          getFocusRingStyle(colors.focus, focused),
        ]}>
        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          secureTextEntry={secureTextEntry && !revealed}
          multiline={multiline}
          maxLength={maxLength}
          keyboardType={keyboardType}
          inputMode={inputMode}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          textContentType={textContentType}
          editable={editable}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          textAlignVertical={multiline ? 'top' : 'center'}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityState={{ disabled: !editable }}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            {
              fontFamily: fontsLoaded ? bodySpec.fontFamily : bodySpec.fallbackFontFamily,
              fontSize: bodySpec.fontSize,
              lineHeight: bodySpec.lineHeight,
              color: editable ? colors.ink : colors.muted,
            },
          ]}
        />

        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
            onPress={() => setRevealed((prev) => !prev)}
            style={({ pressed }) => [
              styles.toggleBtn,
              {
                minHeight: Math.max(Layout.minTouchTarget - 8, 36),
                backgroundColor: pressed ? colors.primarySoft : 'transparent',
              },
            ]}>
            <Icon name={revealed ? 'eye-slash' : 'eye'} size={20} color="muted" />
            <AppText variant="small" color="primary">
              {revealed ? 'Hide' : 'Show'}
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <View accessibilityLiveRegion="polite" style={styles.errorRow}>
          <Icon name="warning-circle" size={20} color="danger" />
          <AppText variant="small" color="danger" style={styles.feedbackText}>
            {error}
          </AppText>
        </View>
      ) : helperText || (showCharCount && maxLength) ? (
        <View style={styles.helperRow}>
          {helperText ? (
            <AppText
              variant="small"
              color={insideFolder ? 'onFolder' : 'muted'}
              style={styles.feedbackText}>
              {helperText}
            </AppText>
          ) : (
            <View style={styles.feedbackText} />
          )}
          {showCharCount && maxLength ? (
            <AppText variant="small" color={insideFolder ? 'onFolder' : 'muted'} tabularNums>
              {value.length}/{maxLength}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    gap: Space.xs,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.control,
    gap: Space.sm,
  },
  input: {
    flex: 1,
    paddingVertical: Space.sm,
    paddingHorizontal: 0,
    minWidth: 0,
  },
  inputMultiline: {
    minHeight: 80,
    alignSelf: 'stretch',
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    paddingHorizontal: Space.xs,
    borderRadius: Radius.control,
    flexShrink: 0,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
  },
  helperRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  feedbackText: {
    flex: 1,
  },
});
