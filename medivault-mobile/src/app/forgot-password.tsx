import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type TextInputInstance } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { validateEmail } from '@/lib/validation';
import { BorderWidth, Radius, Space, useAppTheme } from '@/theme';

export default function ForgotPasswordScreen() {
  useDocumentTitle('Forgot password, MediVault');
  const router = useRouter();
  const { colors } = useAppTheme();

  const emailRef = useRef<TextInputInstance>(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    const err = validateEmail(email);
    setError(err);
    if (err) {
      emailRef.current?.focus();
      return;
    }
    setSubmitted(true);
  };

  return (
    <AuthShell>
      <View style={styles.container}>
        <AppText variant="title1" headingLevel={1}>
          Forgot password
        </AppText>

        {submitted ? (
          <View
            style={[
              styles.resultPanel,
              { backgroundColor: colors.surface, borderColor: colors.line },
            ]}>
            <AppText variant="body">
              If an account exists for that address, a reset link will arrive shortly.
            </AppText>
            <AppText variant="small" color="muted">
              No email is sent in this preview.
            </AppText>
          </View>
        ) : (
          <>
            <TextField
              ref={emailRef}
              label="Email address"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (error) setError(validateEmail(t));
              }}
              onBlur={() => setError(validateEmail(email))}
              error={error}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            <Button label="Send reset link" variant="primary" fullWidth onPress={handleSubmit} />
          </>
        )}

        <Pressable
          accessibilityRole="link"
          onPress={() => router.replace('/sign-in')}
          style={styles.secondaryLink}>
          <AppText variant="bodyStrong" color="primary">
            Back to sign in
          </AppText>
        </Pressable>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Space.xl,
  },
  resultPanel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    padding: Space.xl,
    gap: Space.sm,
  },
  secondaryLink: {
    alignSelf: 'flex-start',
    paddingVertical: Space.xs,
  },
});
