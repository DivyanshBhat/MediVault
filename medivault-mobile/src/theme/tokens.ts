import { Platform, type TextStyle } from 'react-native';

export type ColorTokens = {
  canvas: string;
  surface: string;
  sunken: string;
  ink: string;
  muted: string;
  line: string;
  controlLine: string;
  primary: string;
  onPrimary: string;
  primaryPressed: string;
  primarySoft: string;
  folder: string;
  onFolder: string;
  folderLine: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  warningSoft: string;
  focus: string;
  scrim: string;
};

export type ThemeColor = keyof ColorTokens;

export const Colors: Record<'light' | 'dark', ColorTokens> = {
  light: {
    canvas: '#E8EBE4',
    surface: '#F4F6F0',
    sunken: '#DDE2D8',
    ink: '#1B2A23',
    muted: '#4A5951',
    line: '#C3CBBE',
    controlLine: '#6A7A6F',
    primary: '#1F4D3A',
    onPrimary: '#F4F6F0',
    primaryPressed: '#163A2B',
    primarySoft: '#D3DFD3',
    folder: '#E8D7A6',
    onFolder: '#3A2E0C',
    folderLine: '#8C7630',
    danger: '#93301E',
    dangerSoft: '#F2DDD6',
    warning: '#6E4B08',
    warningSoft: '#F1E5C4',
    focus: '#1C6585',
    scrim: 'rgba(15,25,20,0.55)',
  },
  dark: {
    canvas: '#141B18',
    surface: '#1C2521',
    sunken: '#0F1512',
    ink: '#E7ECE3',
    muted: '#A9B6AD',
    line: '#34433B',
    controlLine: '#73887C',
    primary: '#93C2A6',
    onPrimary: '#10261B',
    primaryPressed: '#7BAD90',
    primarySoft: '#26392F',
    folder: '#4B4126',
    onFolder: '#F0DFB0',
    folderLine: '#A38F55',
    danger: '#F0A08C',
    dangerSoft: '#3B231E',
    warning: '#E3BE6A',
    warningSoft: '#352C17',
    focus: '#7FC4DD',
    scrim: 'rgba(5,10,8,0.70)',
  },
};

export const FontFamilies = {
  literataMedium: 'Literata_500Medium',
  literataSemiBold: 'Literata_600SemiBold',
  atkinsonRegular: 'AtkinsonHyperlegibleNext_400Regular',
  atkinsonSemiBold: 'AtkinsonHyperlegibleNext_600SemiBold',
} as const;

export const FallbackFonts = {
  serif: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'Georgia, serif',
  }),
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'system-ui, sans-serif',
  }),
} as const;

export type TypographyVariant =
  | 'display'
  | 'title1'
  | 'title2'
  | 'recordTitle'
  | 'dateDay'
  | 'body'
  | 'bodyStrong'
  | 'label'
  | 'meta'
  | 'small'
  | 'nav';

export type TypographySpec = {
  fontFamily: string;
  fallbackFontFamily: string;
  fontSize: number;
  lineHeight: number;
};

/**
 * Custom font weights are selected strictly by family name.
 * Never pair `fontWeight` with custom font families.
 */
export const Typography: Record<TypographyVariant, TypographySpec> = {
  display: {
    fontFamily: FontFamilies.literataSemiBold,
    fallbackFontFamily: FallbackFonts.serif,
    fontSize: 36,
    lineHeight: 44,
  },
  title1: {
    fontFamily: FontFamilies.literataSemiBold,
    fallbackFontFamily: FallbackFonts.serif,
    fontSize: 28,
    lineHeight: 36,
  },
  title2: {
    fontFamily: FontFamilies.literataSemiBold,
    fallbackFontFamily: FallbackFonts.serif,
    fontSize: 21,
    lineHeight: 28,
  },
  recordTitle: {
    fontFamily: FontFamilies.literataMedium,
    fallbackFontFamily: FallbackFonts.serif,
    fontSize: 17,
    lineHeight: 24,
  },
  dateDay: {
    fontFamily: FontFamilies.literataMedium,
    fallbackFontFamily: FallbackFonts.serif,
    fontSize: 22,
    lineHeight: 26,
  },
  body: {
    fontFamily: FontFamilies.atkinsonRegular,
    fallbackFontFamily: FallbackFonts.sans,
    fontSize: 16,
    lineHeight: 24,
  },
  bodyStrong: {
    fontFamily: FontFamilies.atkinsonSemiBold,
    fallbackFontFamily: FallbackFonts.sans,
    fontSize: 16,
    lineHeight: 24,
  },
  label: {
    fontFamily: FontFamilies.atkinsonSemiBold,
    fallbackFontFamily: FallbackFonts.sans,
    fontSize: 14,
    lineHeight: 20,
  },
  meta: {
    fontFamily: FontFamilies.atkinsonRegular,
    fallbackFontFamily: FallbackFonts.sans,
    fontSize: 14,
    lineHeight: 20,
  },
  small: {
    fontFamily: FontFamilies.atkinsonRegular,
    fallbackFontFamily: FallbackFonts.sans,
    fontSize: 13,
    lineHeight: 18,
  },
  nav: {
    fontFamily: FontFamilies.atkinsonSemiBold,
    fallbackFontFamily: FallbackFonts.sans,
    fontSize: 13,
    lineHeight: 16,
  },
};

export const TABULAR_NUMS_STYLE: TextStyle = {
  fontVariant: ['tabular-nums'],
};

export const Space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  xxxxl: 64,
} as const;

export const Radius = {
  none: 0,
  tag: 2,
  control: 4,
  panel: 6,
} as const;

export const BorderWidth = {
  hairline: 1,
  strong: 2,
} as const;

export const Layout = {
  breakpoints: {
    medium: 600,
    expanded: 1024,
    wide: 1440,
  },
  padding: {
    compact: 16,
    medium: 24,
    expanded: 32,
    wide: 40,
  },
  maxWidth: {
    medium: 720,
    expanded: 1120,
    wide: 1360,
    form: 560,
    reading: 680,
    authForm: 400,
    dialog: 420,
  },
  nav: {
    bottomBarHeight: 64,
    railWidth: 88,
    sidebarWidth: 240,
    uploadCompactWidth: 40,
    uploadCompactHeight: 32,
  },
  controlHeight: {
    touch: 48,
    desktop: 40,
  },
  minTouchTarget: Platform.select({ android: 48, default: 44 }),
  dateColumnWidth: 56,
  detailPaneWidth: 400,
  recordDetailSideWidth: 360,
  homeFamilyWidth: 320,
  recordTableColumns: {
    date: 128,
    patient: 180,
    category: 170,
    size: 96,
  },
  progressBarHeight: 6,
  rowMinHeight: 56,
  tableRowMinHeight: 56,
} as const;
