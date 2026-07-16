/**
 * Cross-import API exposed *specifically* to `features/command-palette` — FSD's `@x` notation.
 *
 * Features may not import one another through their normal public API, because that is how a
 * dependency graph quietly becomes a cycle. But the palette genuinely offers "switch to dark" as
 * a command, and denying that would mean either duplicating the store's storage key, its
 * `system` resolution and its class-painting, or lifting theme state so far up that the toggle
 * and the palette read it from two different places and drift.
 *
 * `@x` is the sanctioned escape hatch: it makes the coupling explicit and directional. The
 * filename is the *consumer* — this file says "theme, as the command palette is allowed to see
 * it", and nothing else may import it. `features/theme` still may not import the palette.
 *
 * The store hook rather than its values: the palette subscribes with selectors, and re-exporting
 * `setTheme`/`resolved` as plain bindings would hand it a snapshot that never updates.
 * `watchSystemTheme` is not here — the OS listener is the theme feature's own lifecycle.
 */
export { useThemeStore } from '../model/theme-store';
