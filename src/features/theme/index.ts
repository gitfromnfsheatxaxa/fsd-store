/**
 * Public API of the `theme` feature.
 *
 * `ThemeScript` is not here, and that is the one deliberate hole in this file. Everything below
 * is a client module, but the script's only importers are the two root `<html>` shells — the
 * storefront's server layout and `global-error` — and neither has a store to read, a toggle to
 * render or an intl provider to feed one. Routing the script through this barrel would drag
 * `ThemeToggle`, next-intl and zustand into the module graph of every storefront page in order to
 * emit twelve lines of inline JavaScript. The shells import `ui/ThemeScript` directly instead:
 * the anti-FOUC script is infrastructure the app layer owns, not a surface features consume.
 */
export { THEMES, useThemeStore, watchSystemTheme } from './model/theme-store';
export type { Theme } from './model/theme-store';
export { ThemeToggle } from './ui/ThemeToggle';
