import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type TextInputInstance } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useData } from '@/data/DataProvider';
import { ROUTES } from '@/lib/routes';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { validateEmail } from '@/lib/validation';
import { Space } from '@/theme';

export default function SignInScreen() {
  useDocumentTitle('Sign in, MediVault');
  const router = useRouter();
  const { enterPreviewSession } = useData();

  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleSignIn = () => {
    const nextEmailErr = validateEmail(email);
    const nextPasswordErr = password ? null : 'Enter your password.';
    setEmailError(nextEmailErr);
    setPasswordError(nextPasswordErr);

    if (nextEmailErr) {
      emailRef.current?.focus();
      return;
    }
    if (nextPasswordErr) {
      passwordRef.current?.focus();
      return;
    }

    // Nothing typed is stored or logged; opens the synthetic sample workspace.
    enterPreviewSession();
    router.replace(ROUTES.home);
  };

  const handleSampleWorkspace = () => {
    enterPreviewSession();
    router.replace(ROUTES.home);
  };

  return (
    <AuthShell>
      <View style={styles.container}>
        <AppText variant="title1" headingLevel={1}>
          Sign in
        </AppText>

        <View style={styles.fields}>
          <TextField
            ref={emailRef}
            label="Email address"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (emailError) setEmailError(validateEmail(text));
            }}
            onBlur={() => setEmailError(validateEmail(email))}
            error={emailError}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />

          <TextField
            ref={passwordRef}
            label="Password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (passwordError) setPasswordError(text ? null : 'Enter your password.');
            }}
            onBlur={() => setPasswordError(password ? null : 'Enter your password.')}
            error={passwordError}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={handleSignIn}
          />

          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/forgot-password')}
            style={styles.forgotLink}>
            <AppText variant="meta" color="primary">
              Forgot password?
            </AppText>
          </Pressable>
        </View>

        <View style={styles.actions}>
          <Button label="Sign in" variant="primary" fullWidth onPress={handleSignIn} />
          <Button
            label="Open sample workspace"
            variant="secondary"
            fullWidth
            onPress={handleSampleWorkspace}
          />
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/register')}
            style={styles.secondaryLink}>
            <AppText variant="bodyStrong" color="primary">
              Create an account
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
  forgotLink: {
    alignSelf: 'flex-start',
  },
  actions: {
    gap: Space.md,
  },
  secondaryLink: {
    alignSelf: 'flex-start',
    paddingVertical: Space.xs,
  },
});
