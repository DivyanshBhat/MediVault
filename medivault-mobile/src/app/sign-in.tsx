import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
} from "react-native";
import Svg, { Path } from "react-native-svg";

import { AuthShell } from "@/components/auth/AuthShell";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useData } from "@/data/DataProvider";
import { ROUTES } from "@/lib/routes";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { validateEmail } from "@/lib/validation";
import { BorderWidth, Space, useAppTheme } from "@/theme";

/* ─────────────────────────────────────────────
   SOCIAL BRAND ICONS
───────────────────────────────────────────── */

function EmailIcon() {
  return (
    <Svg width={25} height={25} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 6.5L12 13L21 6.5"
        stroke="#1F4D3A"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M5 4.5H19C20.1 4.5 21 5.4 21 6.5V17.5C21 18.6 20.1 19.5 19 19.5H5C3.9 19.5 3 18.6 3 17.5V6.5C3 5.4 3.9 4.5 5 4.5Z"
        stroke="#1F4D3A"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function GoogleLogo() {
  return (
    <Svg width={27} height={27} viewBox="0 0 48 48">
      <Path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4 6v5h6.5c3.8-3.5 6.1-8.6 6.1-14.7Z"
      />
      <Path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.5-5c-1.8 1.2-4.1 2-7 2-5.3 0-9.8-3.6-11.4-8.4H6v5.2C9.4 39.5 16.2 44 24 44Z"
      />
      <Path
        fill="#FBBC05"
        d="M12.6 27.8a12 12 0 0 1 0-7.6V15H6a20 20 0 0 0 0 18l6.6-5.2Z"
      />
      <Path
        fill="#EA4335"
        d="M24 11.8c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.8 29.5 4 24 4 16.2 4 9.4 8.5 6 15l6.6 5.2c1.6-4.8 6.1-8.4 11.4-8.4Z"
      />
    </Svg>
  );
}

function FacebookLogo() {
  return (
    <Svg width={27} height={27} viewBox="0 0 24 24">
      <Path
        fill="#1877F2"
        d="M24 12a12 12 0 1 0-13.875 11.85v-8.38H7.08V12h3.045V9.36c0-3.005 1.79-4.665 4.53-4.665 1.31 0 2.68.235 2.68.235v2.945h-1.51c-1.49 0-1.955.925-1.955 1.875V12h3.325l-.53 3.47h-2.795v8.38A12.003 12.003 0 0 0 24 12Z"
      />
    </Svg>
  );
}

function AppleLogo() {
  return (
    <Svg width={27} height={27} viewBox="0 0 24 24">
      <Path
        fill="#111111"
        d="M16.37 12.5c.02 2.14 1.88 2.85 1.9 2.86-.02.05-.3 1.03-.98 2.04-.59.87-1.2 1.74-2.16 1.76-.94.02-1.25-.57-2.33-.57-1.08 0-1.42.55-2.3.59-.92.03-1.62-.94-2.21-1.8-1.2-1.74-2.12-4.92-.89-7.07.61-1.07 1.7-1.75 2.87-1.77.9-.02 1.75.62 2.31.62.56 0 1.61-.77 2.71-.66.46.02 1.76.18 2.59 1.42-.07.04-1.55.9-1.53 2.58ZM14.59 6.96c.49-.59.82-1.4.73-2.21-.71.03-1.57.47-2.08 1.06-.46.53-.86 1.36-.75 2.15.79.06 1.6-.4 2.1-1Z"
      />
    </Svg>
  );
}

/* ─────────────────────────────────────────────
   SIGN IN SCREEN
───────────────────────────────────────────── */

export default function SignInScreen() {
  useDocumentTitle("Sign in, MediVault");

  const router = useRouter();
  const { enterPreviewSession } = useData();
  const { colors } = useAppTheme();

  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const handleSignIn = () => {
    const nextEmailErr = validateEmail(email);
    const nextPasswordErr = password ? null : "Enter your password.";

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

    // Preview only: credentials are not stored or sent.
    enterPreviewSession();
    router.replace(ROUTES.home);
  };

  const inputBox = (focused: boolean, hasError: boolean) => ({
    backgroundColor: colors.surface,
    borderColor: hasError
      ? colors.danger
      : focused
        ? colors.focus
        : colors.line,
    borderWidth:
      focused || hasError ? BorderWidth.strong : BorderWidth.hairline,
  });

  return (
    <AuthShell>
      <View style={styles.container}>
        {/* HEADING */}

        <View style={styles.heading}>
          <AppText variant="title1" headingLevel={1} color="primary">
            Sign in with email
          </AppText>

          <AppText variant="body" color="muted">
            Access your medical records securely and manage your family's
            health.
          </AppText>
        </View>

        {/* INPUT FIELDS */}

        <View style={styles.fields}>
          <View
            style={[
              styles.inputBox,
              inputBox(emailFocused, Boolean(emailError)),
            ]}
          >
            <EmailIcon />

            <TextInput
              ref={emailRef}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (emailError) {
                  setEmailError(validateEmail(text));
                }
              }}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => {
                setEmailFocused(false);
                setEmailError(validateEmail(email));
              }}
              placeholder="Email"
              placeholderTextColor={colors.muted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              accessibilityLabel="Email address"
              style={[styles.input, { color: colors.ink }]}
            />
          </View>

          {emailError ? (
            <AppText variant="small" color="danger">
              {emailError}
            </AppText>
          ) : null}

          <View
            style={[
              styles.inputBox,
              inputBox(passwordFocused, Boolean(passwordError)),
            ]}
          >
            <Icon name="lock-simple" size={24} color="primary" />

            <TextInput
              ref={passwordRef}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) {
                  setPasswordError(text ? null : "Enter your password.");
                }
              }}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => {
                setPasswordFocused(false);
                setPasswordError(password ? null : "Enter your password.");
              }}
              placeholder="Password"
              placeholderTextColor={colors.muted}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleSignIn}
              accessibilityLabel="Password"
              style={[styles.input, { color: colors.ink }]}
            />
          </View>

          {passwordError ? (
            <AppText variant="small" color="danger">
              {passwordError}
            </AppText>
          ) : null}

          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/forgot-password")}
            style={styles.forgotLink}
          >
            <AppText variant="meta" color="primary">
              Forgot password?
            </AppText>
          </Pressable>
        </View>

        {/* PRIMARY ACTION */}

        <View style={styles.actions}>
          <Button
            label="Get Started"
            variant="primary"
            fullWidth
            onPress={handleSignIn}
            style={styles.primaryButton}
          />

          <Button
            label="Open sample workspace"
            variant="secondary"
            fullWidth
            onPress={() => {
              enterPreviewSession();
              router.replace(ROUTES.home);
            }}
          />
        </View>

        {/* SOCIAL SIGN IN */}

        <View style={styles.socialSection}>
          <View style={styles.dividerRow}>
            <View style={[styles.divider, { backgroundColor: colors.line }]} />

            <AppText variant="meta" color="primary">
              Or sign in with
            </AppText>

            <View style={[styles.divider, { backgroundColor: colors.line }]} />
          </View>

          <View style={styles.socialButtons}>
            <View
              accessible
              accessibilityLabel="Google sign-in coming soon"
              style={[
                styles.socialButton,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.line,
                },
              ]}
            >
              <GoogleLogo />
            </View>

            <View
              accessible
              accessibilityLabel="Facebook sign-in coming soon"
              style={[
                styles.socialButton,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.line,
                },
              ]}
            >
              <FacebookLogo />
            </View>

            <View
              accessible
              accessibilityLabel="Apple sign-in coming soon"
              style={[
                styles.socialButton,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.line,
                },
              ]}
            >
              <AppleLogo />
            </View>
          </View>
        </View>

        {/* REGISTER LINK */}

        <Pressable
          accessibilityRole="link"
          onPress={() => router.push("/register")}
          style={styles.registerLink}
        >
          <AppText variant="small" color="muted">
            New to MediVault?{" "}
            <AppText variant="small" color="primary">
              Create an account
            </AppText>
          </AppText>
        </Pressable>
      </View>
    </AuthShell>
  );
}

/* ─────────────────────────────────────────────
   STYLES
───────────────────────────────────────────── */

const styles = StyleSheet.create({
  container: {
    gap: Space.xl,
  },

  heading: {
    gap: Space.xs,
  },

  fields: {
    gap: Space.md,
  },

  inputBox: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: Space.md,
    paddingHorizontal: Space.lg,
    borderRadius: 999,
    borderWidth: BorderWidth.hairline,
  },

  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: Space.sm,
    fontSize: 16,
    lineHeight: 24,
    outlineStyle: "none",
  } as any,

  forgotLink: {
    alignSelf: "flex-end",
    paddingVertical: Space.xs,
  },

  actions: {
    gap: Space.md,
  },

  primaryButton: {
    minHeight: 52,
    borderRadius: 999,
  },

  socialSection: {
    gap: Space.md,
  },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Space.md,
  },

  divider: {
    flex: 1,
    height: 1,
  },

  socialButtons: {
    flexDirection: "row",
    gap: Space.md,
  },

  socialButton: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    borderWidth: BorderWidth.hairline,
  },

  registerLink: {
    alignSelf: "center",
  },
});
