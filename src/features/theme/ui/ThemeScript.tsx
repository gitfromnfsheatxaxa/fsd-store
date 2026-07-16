import { THEME_STORAGE_KEY } from '../model/theme-store';

/**
 * The anti-FOUC script.
 *
 * The `.dark` class has to be on `<html>` *before the browser paints the first frame*. React
 * cannot do this: the server has no access to localStorage, so it always emits light markup,
 * and by the time a client effect runs the user has already seen a white flash — on a panel
 * someone opens fifty times a day, that flash is the most-noticed thing in the build.
 *
 * A synchronous inline script in `<head>` is the only thing that runs early enough. It is
 * deliberately tiny and defensive: it runs before every error boundary in the app, and a throw
 * here would take the whole document down, so a private-mode localStorage failure must not
 * escape.
 *
 * `<html>` needs `suppressHydrationWarning` because this script mutates the very attribute
 * React is about to diff.
 */
const script = `
(function () {
  try {
    var stored = localStorage.getItem('${THEME_STORAGE_KEY}');
    var dark = stored === 'dark' ||
      ((!stored || stored === 'system') &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
`;

export function ThemeScript() {
    return <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: script }} />;
}
