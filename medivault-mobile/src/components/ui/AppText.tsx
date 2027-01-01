import { Text, type TextProps } from 'react-native';

import {
  TABULAR_NUMS_STYLE,
  Typography,
  useAppTheme,
  type ThemeColor,
  type TypographyVariant,
} from '@/theme';

export type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: ThemeColor;
  tabularNums?: boolean;
  headingLevel?: 1 | 2 | 3;
};

export function AppText({
  variant = 'body',
  color = 'ink',
  tabularNums = false,
  headingLevel,
  style,
  ...rest
}: AppTextProps) {
  const { colors, fontsLoaded } = useAppTheme();
  const spec = Typography[variant];

  const baseStyle = {
    fontFamily: fontsLoaded ? spec.fontFamily : spec.fallbackFontFamily,
    fontSize: spec.fontSize,
    lineHeight: spec.lineHeight,
    color: colors[color],
  };

  return (
    <Text
      accessibilityRole={headingLevel ? 'header' : rest.accessibilityRole}
      aria-level={headingLevel}
      style={[baseStyle, tabularNums && TABULAR_NUMS_STYLE, style]}
      {...rest}
    />
  );
}
