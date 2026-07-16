'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NextIntlClientProvider } from 'next-intl';
import { useEffect, useState, type ReactNode } from 'react';
import { ApiError } from '@/src/shared/api/client';
import en from '@/src/shared/config/messages/en.json';
import ru from '@/src/shared/config/messages/ru.json';
import { useLocaleStore } from '@/src/features/locale';
import { useThemeStore, watchSystemTheme } from '@/src/features/theme';

const MESSAGES = { en, ru } as const;

function makeQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                // dummyjson is a static fixture — refetching it on every window focus would burn
                // requests to redraw identical pixels.
                staleTime: 5 * 60 * 1000,
                gcTime: 10 * 60 * 1000,
                refetchOnWindowFocus: false,
                retry: (failureCount, error) => {
                    // A 4xx means the request was wrong; repeating it verbatim will be wrong
                    // again. Only transport failures and 5xx are worth retrying.
                    if (error instanceof ApiError && error.status && error.status < 500) return false;
                    return failureCount < 2;
                },
                retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
            },
        },
    });
}

/**
 * Dashboard-scoped providers.
 *
 * These mount inside the `(dashboard)` route group, not the root layout — the storefront has no
 * use for a QueryClient or an admin message catalogue, and pushing them to the root would make
 * every storefront page pay for the panel.
 */
export function DashboardProviders({ children }: { children: ReactNode }) {
    // Lazily created and held in state: a module-scope client would be shared across every
    // request on the server, leaking one user's cache into another's.
    const [queryClient] = useState(makeQueryClient);

    const locale = useLocaleStore((state) => state.locale);
    const syncLocale = useLocaleStore((state) => state.sync);
    const syncTheme = useThemeStore((state) => state.sync);

    // Both stores start at their SSR-safe defaults so the first client render matches the
    // server's HTML; reconciling from localStorage happens here, after hydration.
    useEffect(() => {
        syncTheme();
        syncLocale();
        return watchSystemTheme();
    }, [syncTheme, syncLocale]);

    return (
        <QueryClientProvider client={queryClient}>
            <NextIntlClientProvider
                locale={locale}
                messages={MESSAGES[locale]}
                timeZone="UTC"
                now={new Date(0)}
            >
                {children}
            </NextIntlClientProvider>
        </QueryClientProvider>
    );
}
