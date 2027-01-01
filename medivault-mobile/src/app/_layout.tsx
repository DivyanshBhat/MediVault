import { AtkinsonHyperlegibleNext_400Regular } from '@expo-google-fonts/atkinson-hyperlegible-next/400Regular';
import { AtkinsonHyperlegibleNext_600SemiBold } from '@expo-google-fonts/atkinson-hyperlegible-next/600SemiBold';
import { Literata_500Medium } from '@expo-google-fonts/literata/500Medium';
import { Literata_600SemiBold } from '@expo-google-fonts/literata/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';

import { Notice } from '@/components/ui/Notice';
import { DataProvider, useData } from '@/data/DataProvider';
import { AppThemeProvider, useAppTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isPreviewSession } = useData();
  const { colors, scheme } = useAppTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.canvas },
        }}>
        {/*
          NOT SECURITY: `isPreviewSession` is an in-memory UI preview flag only.
          Real authentication and server-side authorization will replace this.
        */}
        <Stack.Protected guard={isPreviewSession}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>

        <Stack.Protected guard={!isPreviewSession}>
          <Stack.Screen name="sign-in" />
          <Stack.Screen name="register" />
          <Stack.Screen name="forgot-password" />
        </Stack.Protected>

        <Stack.Screen name="legal/terms" />
        <Stack.Screen name="legal/privacy-policy" />
      </Stack>
      <Notice />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Literata_500Medium,
    Literata_600SemiBold,
    AtkinsonHyperlegibleNext_400Regular,
    AtkinsonHyperlegibleNext_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {
        // Ignore if the splash screen was already hidden.
      });
    }
  }, [fontError, fontsLoaded]);

  // Keep splash screen up until fonts resolve or fail (falls back to system fonts on error).
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AppThemeProvider fontsLoaded={fontsLoaded && !fontError}>
      <DataProvider>
        <RootNavigator />
      </DataProvider>
    </AppThemeProvider>
  );
}
