'use client';

import { create } from 'zustand';

export const THEMES = ['light', 'dark', 'system'] as const;
export type Theme = (typeof THEMES)[number];

/** Shared with the blocking script in the root layout — both must agree or the page flashes. */
export const THEME_STORAGE_KEY = 'novastore-theme';

interface ThemeState {
    theme: Theme;
    /** What is actually painted right now — `system` resolves to one of these. */
    resolved: 'light' | 'dark';
    setTheme: (theme: Theme) => void;
    /** Re-reads storage + the OS preference. Called once on mount. */
    sync: () => void;
}

function prefersDark(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function resolve(theme: Theme): 'light' | 'dark' {
    return theme === 'system' ? (prefersDark() ? 'dark' : 'light') : theme;
}

function readStored(): Theme {
    if (typeof window === 'undefined') return 'system';
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return THEMES.includes(stored as Theme) ? (stored as Theme) : 'system';
}

/** The single place the `.dark` class is toggled. */
function paint(resolved: 'light' | 'dark'): void {
    document.documentElement.classList.toggle('dark', resolved === 'dark');
}

/**
 * Theme state.
 *
 * Zustand's `persist` middleware is deliberately *not* used here. Persist writes a wrapped
 * envelope (`{state:{...},version:0}`), and the blocking anti-FOUC script in the root layout
 * would then have to JSON.parse and reach into that private shape before React exists — a
 * silent breakage the first time the middleware's serialisation changes. A flat string under a
 * shared exported key is something both readers can agree on.
 *
 * The store is initialised to `system` on both server and client so the first client render
 * matches the server's HTML; `sync()` then reconciles from storage in an effect. The class on
 * `<html>` is already correct by then — the script set it before first paint — so nothing
 * flashes.
 */
export const useThemeStore = create<ThemeState>((set) => ({
    theme: 'system',
    resolved: 'light',

    setTheme: (theme) => {
        const resolved = resolve(theme);
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
        paint(resolved);
        set({ theme, resolved });
    },

    sync: () => {
        const theme = readStored();
        const resolved = resolve(theme);
        paint(resolved);
        set({ theme, resolved });
    },
}));

/**
 * Keeps `system` honest: if the OS flips to dark while the panel is open, the panel follows.
 * Returns a cleanup function.
 */
export function watchSystemTheme(): () => void {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const onChange = () => {
        const { theme } = useThemeStore.getState();
        if (theme !== 'system') return;
        const resolved = prefersDark() ? 'dark' : 'light';
        paint(resolved);
        useThemeStore.setState({ resolved });
    };

    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
}
