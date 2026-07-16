'use client';

import { useSyncExternalStore } from 'react';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void): () => void {
    const query = window.matchMedia(REDUCED_MOTION);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
}

/**
 * Whether the reader has asked the system for reduced motion.
 *
 * The global rule in `globals.css` cannot reach a Recharts chart: Recharts animates by
 * interpolating SVG geometry in JS, and no `animation-duration` override touches a number being
 * tweened on a timer. So the preference has to be read in JS and handed to the chart as a prop —
 * otherwise the page with the most motion on it is the one page that ignores the setting.
 *
 * `useSyncExternalStore` rather than `useState` + an effect: it keeps `matchMedia` out of render
 * on the server (the third argument answers for SSR, where no preference is knowable), so there
 * is no hydration mismatch, and it still re-renders if the setting flips while the panel is open.
 */
export function usePrefersReducedMotion(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(REDUCED_MOTION).matches,
        () => false,
    );
}
