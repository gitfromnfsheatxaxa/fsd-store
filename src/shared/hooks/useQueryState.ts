'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

/**
 * Table state that lives in the URL.
 *
 * Search, filters, sort and page belong in the address bar, not in `useState`. A moderator who
 * filters to `pending` orders and sends the link to a colleague should be sending the filtered
 * view; the browser Back button should undo a filter rather than leaving the section entirely;
 * and a refresh should not silently reset the work. All of that is free once the URL is the
 * source of truth, and none of it is achievable with local state.
 *
 * `replace` rather than `push`: typing six characters into a search box would otherwise stack
 * six history entries, and Back would walk them one keystroke at a time.
 *
 * `scroll: false` because updating a filter must not throw the reader back to the top of the
 * page they are reading.
 *
 * Callers must sit inside a `<Suspense>` boundary — `useSearchParams` opts the tree into
 * client rendering, and Next 16 fails the build if it is unguarded on a prerendered route.
 */
export function useQueryState() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const get = useCallback(
        (key: string, fallback: string): string => searchParams.get(key) ?? fallback,
        [searchParams],
    );

    const getNumber = useCallback(
        (key: string, fallback: number): number => {
            const raw = searchParams.get(key);
            if (raw === null) return fallback;
            const parsed = Number(raw);
            return Number.isFinite(parsed) ? parsed : fallback;
        },
        [searchParams],
    );

    /**
     * Applies a patch of params. A `null` value removes the key, so the URL only ever carries
     * settings that differ from the defaults instead of accumulating `&status=all&country=all`
     * noise.
     */
    const set = useCallback(
        (patch: Record<string, string | number | null>) => {
            const next = new URLSearchParams(searchParams.toString());

            for (const [key, value] of Object.entries(patch)) {
                if (value === null || value === '') next.delete(key);
                else next.set(key, String(value));
            }

            const query = next.toString();
            router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
        },
        [router, pathname, searchParams],
    );

    return useMemo(() => ({ get, getNumber, set }), [get, getNumber, set]);
}
