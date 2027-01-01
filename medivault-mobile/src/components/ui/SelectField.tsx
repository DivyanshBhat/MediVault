import { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { getFocusRingStyle } from '@/components/ui/focus';
import { Icon } from '@/components/ui/Icon';
import { useLayout } from '@/lib/useLayout';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export type SelectOption = {
  value: string;
  label: string;
};

export type SelectFieldProps = {
  label: string;
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string | null;
  helperText?: string;
  disabled?: boolean;
  insideFolder?: boolean;
  hideLabel?: boolean;
  accessibilityLabel?: string;
};

export function SelectField({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select',
  error,
  helperText,
  disabled = false,
  insideFolder = false,
  hideLabel = false,
  accessibilityLabel,
}: SelectFieldProps) {
  const { colors } = useAppTheme();
  const { isCompact, controlHeight } = useLayout();
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const selected = options.find((opt) => opt.value === value);
  const hasError = Boolean(error);

  useEffect(() => {
    if (open) {
      const idx = options.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
    }
  }, [open, options, value]);

  useEffect(() => {
    if (!open || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % options.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      } else if (e.key === 'Enter' && options[activeIndex]) {
        e.preventDefault();
        onChange(options[activeIndex].value);
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, onChange, open, options]);

  const borderWidth = hasError || focused || open ? BorderWidth.strong : BorderWidth.hairline;
  const borderColor = hasError
    ? colors.danger
    : focused || open
      ? colors.focus
      : insideFolder
        ? colors.folderLine
        : colors.controlLine;
  const padAdjust = borderWidth === BorderWidth.strong ? 0 : 1;

  const renderOptionsList = () => (
    <ScrollView style={styles.optionsScroll} keyboardShouldPersistTaps="handled">
      {options.map((opt, idx) => {
        const isSelected = opt.value === value;
        const isHighlighted = open && idx === activeIndex;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="radio"
            accessibilityLabel={opt.label}
            accessibilityState={{ checked: isSelected }}
            onPress={() => {
              onChange(opt.value);
              setOpen(false);
            }}
            style={(state) => {
              const hovered = (state as { hovered?: boolean }).hovered ?? false;
              return [
                styles.optionRow,
                {
                  minHeight: Layout.minTouchTarget,
                  backgroundColor:
                    isSelected || isHighlighted || hovered || state.pressed
                      ? colors.primarySoft
                      : colors.surface,
                  borderBottomColor: colors.line,
                  borderBottomWidth: idx === options.length - 1 ? 0 : BorderWidth.hairline,
                },
              ];
            }}>
            <AppText
              variant={isSelected ? 'bodyStrong' : 'body'}
              color={isSelected ? 'primary' : 'ink'}
              style={styles.optionLabel}>
              {opt.label}
            </AppText>
            {isSelected ? (
              <AppText variant="small" color="primary">
                Selected
              </AppText>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );

  return (
    <View style={[styles.wrapper, !isCompact && open && styles.wrapperOpen]}>
      {!hideLabel ? (
        <AppText variant="label" color={insideFolder ? 'onFolder' : 'ink'}>
          {label}
        </AppText>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? `${label}, ${selected ? selected.label : placeholder}`}
        accessibilityState={{ expanded: open, disabled }}
        disabled={disabled}
        onPress={() => setOpen((prev) => !prev)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={(state) => {
          const hovered = (state as { hovered?: boolean }).hovered ?? false;
          return [
            styles.trigger,
            {
              minHeight: controlHeight,
              backgroundColor: disabled
                ? colors.sunken
                : hovered || state.pressed
                  ? colors.primarySoft
                  : colors.surface,
              borderColor,
              borderWidth,
              paddingHorizontal: Space.md + padAdjust,
              paddingVertical: padAdjust,
            },
            getFocusRingStyle(colors.focus, focused),
          ];
        }}>
        <AppText
          variant="body"
          color={disabled || !selected ? 'muted' : 'ink'}
          numberOfLines={1}
          style={styles.triggerText}>
          {selected ? selected.label : placeholder}
        </AppText>
        <Icon name="caret-down" size={20} color="muted" />
      </Pressable>

      {/* Wider screens: anchored inline dropdown list */}
      {!isCompact && open ? (
        <View
          style={[
            styles.dropdown,
            {
              backgroundColor: colors.surface,
              borderColor: colors.controlLine,
            },
          ]}>
          {renderOptionsList()}
        </View>
      ) : null}

      {/* Compact: bottom panel modal */}
      {isCompact ? (
        <Modal
          visible={open}
          transparent
          animationType="fade"
          onRequestClose={() => setOpen(false)}>
          <View style={[styles.modalBackdrop, { backgroundColor: colors.scrim }]}>
            <Pressable style={styles.backdropDismiss} onPress={() => setOpen(false)} />
            <View
              style={[
                styles.bottomPanel,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.line,
                },
              ]}>
              <View style={[styles.panelHeader, { borderBottomColor: colors.line }]}>
                <AppText variant="title2" headingLevel={2}>
                  {label}
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Close ${label}`}
                  onPress={() => setOpen(false)}
                  style={styles.closeBtn}>
                  <Icon name="x" size={20} color="ink" />
                </Pressable>
              </View>
              {renderOptionsList()}
            </View>
          </View>
        </Modal>
      ) : null}

      {hasError ? (
        <View accessibilityLiveRegion="polite" style={styles.errorRow}>
          <Icon name="warning-circle" size={20} color="danger" />
          <AppText variant="small" color="danger" style={styles.feedbackText}>
            {error}
          </AppText>
        </View>
      ) : helperText ? (
        <AppText variant="small" color={insideFolder ? 'onFolder' : 'muted'}>
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Space.xs,
    position: 'relative',
  },
  wrapperOpen: {
    zIndex: 40,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
    borderRadius: Radius.control,
  },
  triggerText: {
    flex: 1,
  },
  dropdown: {
    marginTop: Space.xs,
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.control,
    maxHeight: 280,
    overflow: 'hidden',
  },
  optionsScroll: {
    maxHeight: 320,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.sm,
  },
  optionLabel: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdropDismiss: {
    flex: 1,
  },
  bottomPanel: {
    borderTopWidth: BorderWidth.hairline,
    borderTopLeftRadius: Radius.panel,
    borderTopRightRadius: Radius.panel,
    maxHeight: '70%',
    paddingBottom: Space.xl,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    borderBottomWidth: BorderWidth.hairline,
  },
  closeBtn: {
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
  },
  feedbackText: {
    flex: 1,
  },
});
