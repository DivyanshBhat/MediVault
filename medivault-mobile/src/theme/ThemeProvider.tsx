import { DefaultTheme, ThemeProvider as NavigationThemeProvider, type Theme } from 'expo-router';
import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { Platform } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, FontFamilies, type ColorTokens } from '@/theme/tokens';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

type ThemeContextValue = {
  preference: ThemePreference;
  setPreference: (next: ThemePreference) => void;
  scheme: ResolvedTheme;
  colors: ColorTokens;
  fontsLoaded: boolean;
};

const AppThemeContext = createContext<ThemeContextValue | null>(null);

type AppThemeProviderProps = PropsWithChildren<{
  fontsLoaded: boolean;
}>;

export function AppThemeProvider({ fontsLoaded, children }: AppThemeProviderProps) {
  const systemScheme = useColorScheme();
  // Held in memory only for this UI foundation stage.
  const [preference, setPreference] = useState<ThemePreference>('system');

  const scheme: ResolvedTheme =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;

  const colors = Colors[scheme];

  const navigationTheme = useMemo<Theme>(
    () => ({
      ...DefaultTheme,
      dark: scheme === 'dark',
      colors: {
        primary: colors.primary,
        background: colors.canvas,
        card: colors.surface,
        text: colors.ink,
        border: colors.line,
        notification: colors.danger,
      },
      fonts: {
        regular: {
          fontFamily: fontsLoaded ? FontFamilies.atkinsonRegular : 'sans-serif',
          fontWeight: '400',
        },
        medium: {
          fontFamily: fontsLoaded ? FontFamilies.atkinsonSemiBold : 'sans-serif',
          fontWeight: '500',
        },
        bold: {
          fontFamily: fontsLoaded ? FontFamilies.atkinsonSemiBold : 'sans-serif',
          fontWeight: '600',
        },
        heavy: {
          fontFamily: fontsLoaded ? FontFamilies.literataSemiBold : 'serif',
          fontWeight: '600',
        },
      },
    }),
    [colors, fontsLoaded, scheme]
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const root = document.documentElement;
    root.style.backgroundColor = colors.canvas;
    root.style.colorScheme = scheme;
    root.style.setProperty('--mv-canvas', colors.canvas);
    root.style.setProperty('--mv-focus', colors.focus);
    document.body.style.backgroundColor = colors.canvas;
    document.body.style.color = colors.ink;
  }, [colors.canvas, colors.focus, colors.ink, scheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, setPreference, scheme, colors, fontsLoaded }),
    [colors, fontsLoaded, preference, scheme]
  );

  return (
    <AppThemeContext.Provider value={value}>
      <NavigationThemeProvider value={navigationTheme}>{children}</NavigationThemeProvider>
    </AppThemeContext.Provider>
  );
}

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(AppThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used inside AppThemeProvider');
  }
  return ctx;
}
