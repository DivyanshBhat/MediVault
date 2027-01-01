import { useWindowDimensions } from 'react-native';

import { Layout } from '@/theme/tokens';

export type Breakpoint = 'compact' | 'medium' | 'expanded' | 'wide';

export type LayoutInfo = {
  width: number;
  height: number;
  breakpoint: Breakpoint;
  isCompact: boolean;
  isMedium: boolean;
  isExpanded: boolean;
  isWide: boolean;
  isExpandedOrUp: boolean;
  isMediumOrUp: boolean;
  pagePadding: number;
  maxWidth: number | undefined;
  controlHeight: number;
};

export function useLayout(): LayoutInfo {
  const { width, height } = useWindowDimensions();

  let breakpoint: Breakpoint = 'compact';
  if (width >= Layout.breakpoints.wide) {
    breakpoint = 'wide';
  } else if (width >= Layout.breakpoints.expanded) {
    breakpoint = 'expanded';
  } else if (width >= Layout.breakpoints.medium) {
    breakpoint = 'medium';
  }

  const pagePadding = Layout.padding[breakpoint];
  const maxWidth =
    breakpoint === 'wide'
      ? Layout.maxWidth.wide
      : breakpoint === 'expanded'
        ? Layout.maxWidth.expanded
        : breakpoint === 'medium'
          ? Layout.maxWidth.medium
          : undefined;

  const isExpandedOrUp = breakpoint === 'expanded' || breakpoint === 'wide';

  return {
    width,
    height,
    breakpoint,
    isCompact: breakpoint === 'compact',
    isMedium: breakpoint === 'medium',
    isExpanded: breakpoint === 'expanded',
    isWide: breakpoint === 'wide',
    isExpandedOrUp,
    isMediumOrUp: breakpoint !== 'compact',
    pagePadding,
    maxWidth,
    controlHeight: isExpandedOrUp ? Layout.controlHeight.desktop : Layout.controlHeight.touch,
  };
}
