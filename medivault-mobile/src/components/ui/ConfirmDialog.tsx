import { useEffect, useRef } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View, type PressableInstance } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

export type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { colors } = useAppTheme();
  const cancelRef = useRef<PressableInstance>(null);
  const confirmRef = useRef<PressableInstance>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (!visible) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const focusTimer = setTimeout(() => {
      const target = destructive ? cancelRef.current : confirmRef.current;
      const el = target as unknown as { focus?: () => void } | null;
      el?.focus?.();
    }, 20);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKey);
      previousFocusRef.current?.focus?.();
    };
  }, [destructive, onCancel, visible]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onCancel}>
      <View style={[styles.scrim, { backgroundColor: colors.scrim }]}>
        <Pressable style={styles.dismissLayer} onPress={onCancel} accessible={false} />
        <View
          accessibilityViewIsModal
          role={Platform.OS === 'web' ? 'dialog' : undefined}
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surface,
              borderColor: colors.line,
            },
          ]}>
          <AppText variant="title2" headingLevel={2}>
            {title}
          </AppText>
          <AppText variant="body" color="muted">
            {body}
          </AppText>
          <View style={styles.actions}>
            <Button ref={cancelRef} label={cancelLabel} variant="secondary" onPress={onCancel} />
            <Button
              ref={confirmRef}
              label={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              onPress={onConfirm}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Space.lg,
  },
  dismissLayer: {
    ...StyleSheet.absoluteFill,
  },
  dialog: {
    width: '100%',
    maxWidth: Layout.maxWidth.dialog,
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    padding: Space.xl,
    gap: Space.lg,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: Space.sm,
  },
});
