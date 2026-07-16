'use client';

import { useEffect, useState } from 'react';

/**
 * Debounce a fast-changing value.
 *
 * A search box drives both a network request and a URL rewrite. Typing "smartphone" unthrottled
 * is ten requests, nine of which are already stale when they land — and TanStack Query would
 * cache ten near-useless entries. 300ms is the usual floor for "felt instant but stopped
 * typing".
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);

    return debounced;
}
