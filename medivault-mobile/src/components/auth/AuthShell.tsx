
import AuthBackground from "@/assets/images/auth/glassy-green-mint-waves.png";
import MediVaultLogo from "@/assets/images/branding/medivault-logo.png";

import { useRouter } from "expo-router";
import type { PropsWithChildren } from "react";
import {
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/ui/AppText";
import { Icon, MediVaultWordmark } from "@/components/ui/Icon";
import { useLayout } from "@/lib/useLayout";
import { BorderWidth, Layout, Radius, Space, useAppTheme } from "@/theme";

export function AuthShell({ children }: PropsWithChildren) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isExpandedOrUp, pagePadding } = useLayout();
  const insets = useSafeAreaInsets();

  const legalFooter = (
    <View style={styles.legalRow}>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push("/legal/terms")}
      >
        <AppText variant="small" color="primary">
          Terms of Service
        </AppText>
      </Pressable>

      <Pressable
        accessibilityRole="link"
        onPress={() => router.push("/legal/privacy-policy")}
      >
        <AppText variant="small" color="primary">
          Privacy Policy
        </AppText>
      </Pressable>
    </View>
  );

  const previewNote = (
    <View
      style={[
        styles.note,
        {
          backgroundColor: colors.warningSoft,
          borderColor: colors.warning,
        },
      ]}
    >
      <Icon name="info" size={20} color="warning" />
      <AppText variant="small" color="warning" style={styles.noteText}>
        Preview build. Accounts are simulated. Do not enter a real password.
      </AppText>
    </View>
  );

  const formContent = (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={[
        styles.flex,
        { backgroundColor: isExpandedOrUp ? "transparent" : colors.canvas },
      ]}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingHorizontal: pagePadding,
          paddingTop:
            Platform.OS === "web" ? pagePadding : insets.top + pagePadding,
          paddingBottom: Math.max(insets.bottom, Space.xxl),
        },
      ]}
    >
      <View
        nativeID="main-content"
        role={Platform.OS === "web" ? "main" : undefined}
        style={styles.formCol}
      >
        {!isExpandedOrUp ? (
          <View style={styles.compactMark}>
            <MediVaultWordmark />
          </View>
        ) : null}

        {previewNote}

        {isExpandedOrUp ? (
          <View style={styles.formCard}>
            <View style={styles.formCardContent}>
              {children}
            </View>
          </View>
        ) : (
          children
        )}

        <View style={[styles.footerDivider, { borderTopColor: colors.line }]}>
          {legalFooter}
        </View>
      </View>
    </ScrollView>
  );

  if (isExpandedOrUp) {
    return (
      <ImageBackground
        source={AuthBackground}
        resizeMode="stretch"
        imageStyle={{ transform: [{ translateY: -180 }] }}
        style={styles.splitRoot}
      >
        {/* LEFT PANEL */}
        <View style={styles.leftPanel}>
          <View style={styles.leftContent}>
            <View style={styles.logoGlass}>
              <Image
                source={MediVaultLogo}
                resizeMode="contain"
                accessibilityLabel="MediVault"
                style={styles.brandLogo}
              />
            </View>

            <View style={styles.taglineContainer}>
              <AppText
                variant="display"
                color="onPrimary"
                style={styles.tagline}
              >
                Your family’s complete medical history.
                {"\n"}
                <AppText variant="display" style={styles.taglineAccent}>
                  One tap away.
                </AppText>
              </AppText>

              <AppText
                variant="small"
                color="onPrimary"
                style={styles.taglineSubtext}
              >
                Secure. Private. Always with you.
              </AppText>
            </View>
          </View>
        </View>

        {/* RIGHT PANEL */}
        <View style={styles.rightPanel}>
          {formContent}
        </View>
      </ImageBackground>
    );
  }

  if (Platform.OS === "web") {
    return formContent;
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.canvas }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {formContent}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  splitRoot: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
  },

  leftPanel: {
    width: "44%",
    flexGrow: 0,
    flexShrink: 0,
    justifyContent: "space-between",
    padding: Space.xxxl,
  },

  leftContent: {
    flex: 1,
    justifyContent: "flex-start",
  },

  logoGlass: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(250, 248, 238, 0.88)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.65)",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 9,

    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },

  brandLogo: {
    width: 220,
    height: 64,
  },

  rightPanel: {
    flex: 1,
    minWidth: 0,
  },

  taglineContainer: {
    marginTop: 280,
  },

  tagline: {
    maxWidth: 420,
  },

  taglineAccent: {
    color: "#D6B66A",
  },

  taglineSubtext: {
    marginTop: 25,
    letterSpacing: 0.5,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },

  formCol: {
    width: "100%",
    maxWidth: Layout.maxWidth.authForm,
    alignSelf: "center",
    gap: Space.xl,
  },

  formCard: {
    overflow: "hidden",
    backgroundColor: "rgba(244, 246, 240, 0.32)",
    backdropFilter:
      Platform.OS === "web" ? "blur(20px) saturate(150%)" : undefined,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.75)",
    borderRadius: 26,

    shadowColor: "#1B2A23",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.14,
    shadowRadius: 30,
    elevation: 8,
  },

  formCardContent: {
    padding: Space.xxl,
  },

  compactMark: {
    alignSelf: "flex-start",
  },

  note: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Space.sm,
    padding: Space.md,
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.control,
  },

  noteText: {
    flex: 1,
  },

  footerDivider: {
    borderTopWidth: BorderWidth.hairline,
    paddingTop: Space.lg,
  },

  legalRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Space.xl,
  },
});
