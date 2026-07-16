'use client';

import { create } from 'zustand';

export const LOCALES = ['en', 'ru'] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, string> = {
    en: 'English',
    ru: 'Русский',
};

export const LOCALE_STORAGE_KEY = 'novastore-locale';

interface LocaleState {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    sync: () => void;
}

function readStored(): Locale {
    if (typeof window === 'undefined') return 'en';
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return LOCALES.includes(stored as Locale) ? (stored as Locale) : 'en';
}

/**
 * Language selection.
 *
 * next-intl is wired **without locale routing** — no `[locale]` segment, no middleware. The
 * routed setup is the one you reach for by default, but here it would rewrite every storefront
 * URL (`/shop` → `/en/shop`) to add a language switcher to the admin panel. That is a breaking
 * change to a working surface in exchange for nothing the TZ asked for.
 *
 * Instead the locale is client state, the messages are picked in a provider, and `<html lang>`
 * is kept in step. The trade-off is honest and bounded: the admin panel is not indexed and has
 * no per-language URLs to share. If the storefront ever needs localised, crawlable URLs, that
 * is the point to adopt routing — and it would be a self-contained migration.
 */
export const useLocaleStore = create<LocaleState>((set) => ({
    locale: 'en',

    setLocale: (locale) => {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
        document.documentElement.lang = locale;
        set({ locale });
    },

    sync: () => {
        const locale = readStored();
        document.documentElement.lang = locale;
        set({ locale });
    },
}));
