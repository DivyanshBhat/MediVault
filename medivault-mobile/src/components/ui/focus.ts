import { type ViewStyle } from 'react-native';

/**
 * Web keyboard focus ring styling.
 * On web, `global.css` handles focus strictly via `:focus-visible` and suppresses
 * rings on `:focus:not(:focus-visible)` so focus outlines appear only during
 * keyboard navigation (never on page load or mouse click).
 */
export function getFocusRingStyle(_color: string, _focused: boolean): ViewStyle | null {
  return null;
}
