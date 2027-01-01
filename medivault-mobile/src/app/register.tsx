import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type TextInputInstance } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { TextField } from '@/components/ui/TextField';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
} from '@/lib/validation';
import { BorderWidth, Radius, Space, useAppTheme } from '@/theme';

export default function RegisterScreen() {
  useDocumentTitle('Create an account, MediVault');
  const router = useRouter();
  const { colors } = useAppTheme();

  const nameRef = useRef<TextInputInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);

  const [nameErr, setNameErr] = useState<string | null>(null);
  const [emailErr, setEmailErr] = useState<string | null>(null);
  const [passwordErr, setPasswordErr] = useState<string | null>(null);
  const [confirmErr, setConfirmErr] = useState<string | null>(null);
  const [agreedErr, setAgreedErr] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    const eName = validateFullName(fullName);
    const eEmail = validateEmail(email);
    const ePass = validatePassword(password, 8);
    const eConfirm = validateConfirmPassword(password, confirm);
    const eAgreed = agreed ? null : 'Agree to the Terms of Service and Privacy Policy to continue.';

    setNameErr(eName);
    setEmailErr(eEmail);
    setPasswordErr(ePass);
    setConfirmErr(eConfirm);
    setAgreedErr(eAgreed);

    if (eName) {
      nameRef.current?.focus();
      return;
    }
    if (eEmail) {
      emailRef.current?.focus();
      return;
    }
    if (ePass) {
      passwordRef.current?.focus();
      return;
    }
    if (eConfirm) {
      confirmRef.current?.focus();
      return;
    }
    if (eAgreed) return;

    // Nothing typed is stored, sent or logged.
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <AuthShell>
        <View style={styles.container}>
          <AppText variant="title1" headingLevel={1}>
            Check your email
          </AppText>
          <View
            style={[
              styles.resultPanel,
              { backgroundColor: colors.surface, borderColor: colors.line },
            ]}>
            <AppText variant="body">
              No email is sent in this preview. Once sign-in is connected, a verification link
              would be sent to confirm your account.
            </AppText>
          </View>
          <Button
            label="Back to sign in"
            variant="primary"
            fullWidth
            onPress={() => router.replace('/sign-in')}
          />
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <View style={styles.container}>
        <AppText variant="title1" headingLevel={1}>
          Create an account
        </AppText>

        <View style={styles.fields}>
          <TextField
            ref={nameRef}
            label="Full name"
            value={fullName}
            onChangeText={(t) => {
              setFullName(t);
              if (nameErr) setNameErr(validateFullName(t));
            }}
            onBlur={() => setNameErr(validateFullName(fullName))}
            error={nameErr}
            autoComplete="name"
            maxLength={100}
          />

          <TextField
            ref={emailRef}
            label="Email address"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (emailErr) setEmailErr(validateEmail(t));
            }}
            onBlur={() => setEmailErr(validateEmail(email))}
            error={emailErr}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <TextField
            ref={passwordRef}
            label="Password"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              if (passwordErr) setPasswordErr(validatePassword(t, 8));
            }}
            onBlur={() => setPasswordErr(validatePassword(password, 8))}
            helperText="At least 8 characters."
            error={passwordErr}
            secureTextEntry
            autoCapitalize="none"
          />

          <TextField
            ref={confirmRef}
            label="Confirm password"
            value={confirm}
            onChangeText={(t) => {
              setConfirm(t);
              if (confirmErr) setConfirmErr(validateConfirmPassword(password, t));
            }}
            onBlur={() => setConfirmErr(validateConfirmPassword(password, confirm))}
            error={confirmErr}
            secureTextEntry
            autoCapitalize="none"
          />

          <Checkbox
            checked={agreed}
            onChange={(next) => {
              setAgreed(next);
              if (agreedErr) setAgreedErr(next ? null : agreedErr);
            }}
            accessibilityLabel="I agree to the Terms of Service and Privacy Policy"
            error={agreedErr}
            label={
              <AppText variant="body">
                I agree to the{' '}
                <AppText
                  variant="bodyStrong"
                  color="primary"
                  onPress={() => router.push('/legal/terms')}>
                  Terms of Service
                </AppText>{' '}
                and{' '}
                <AppText
                  variant="bodyStrong"
                  color="primary"
                  onPress={() => router.push('/legal/privacy-policy')}>
                  Privacy Policy
                </AppText>
              </AppText>
            }
          />
        </View>

        <View style={styles.actions}>
          <Button label="Create account" variant="primary" fullWidth onPress={handleSubmit} />
          <Pressable
            accessibilityRole="link"
            onPress={() => router.replace('/sign-in')}
            style={styles.secondaryLink}>
            <AppText variant="bodyStrong" color="primary">
              Back to sign in
            </AppText>
          </Pressable>
        </View>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Space.xl,
  },
  fields: {
    gap: Space.lg,
  },
  actions: {
    gap: Space.md,
  },
  secondaryLink: {
    alignSelf: 'flex-start',
    paddingVertical: Space.xs,
  },
  resultPanel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    padding: Space.xl,
  },
});
