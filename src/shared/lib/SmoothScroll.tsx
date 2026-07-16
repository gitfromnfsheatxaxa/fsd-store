'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';
import { DASHBOARD_ROOT } from '@/src/shared/config/navigation';

interface SmoothScrollProps {
    children: React.ReactNode;
}

/**
 * Lenis is right for the storefront — a long editorial page that should feel unhurried. It is
 * wrong for the admin panel, and not as a matter of taste: virtualised lists read `scrollTop`
 * every frame to decide which rows exist, and an eased 1.8s interpolation feeds them a position
 * that lags the real one, so rows blank out mid-flick. Sticky table headers judder against it,
 * and a moderator paging through 200 orders wants the scroll to stop when they stop.
 *
 * One prefix covers the whole panel because every admin route is namespaced under it — see
 * `shared/config/navigation.ts`.
 */
const NO_SMOOTH_SCROLL = DASHBOARD_ROOT;

export function SmoothScroll({ children }: SmoothScrollProps) {
    const pathname = usePathname();
    const enabled = !(pathname === NO_SMOOTH_SCROLL || pathname.startsWith(`${NO_SMOOTH_SCROLL}/`));

    useEffect(() => {
        if (!enabled) return;

        // Imported here rather than at module scope: this component sits in the root layout, so a
        // static import would put ~27KB of smooth-scroll library in the first load of every
        // dashboard route — the one subtree the line above guarantees will never construct it.
        let instance: Lenis | undefined;
        let frame = 0;
        let disposed = false;

        void import('lenis').then(({ default: LenisClass }) => {
            // The import can settle after an unmount, or after a hop into the panel flipped
            // `enabled` — cleanup has already run by then and would have nothing to destroy. Bail
            // before construction rather than leaving an unreachable instance driving a loop that
            // nothing holds a handle to.
            if (disposed) return;

            instance = new LenisClass({
                duration: 1.8,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                orientation: 'vertical',
                gestureOrientation: 'vertical',
                smoothWheel: true,
                wheelMultiplier: 0.7,
                touchMultiplier: 2,
                infinite: false,
                lerp: 0.06,
                prevent: (node) => node.classList.contains('lenis-stop'),
            });

            // The rAF handle must be tracked and cancelled. Without this the loop re-queues itself
            // forever after `destroy()`, so every navigation between the storefront and the panel
            // would leave another orphaned loop ticking a dead Lenis instance for the rest of the
            // session.
            const raf = (time: number) => {
                instance?.raf(time);
                frame = requestAnimationFrame(raf);
            };
            frame = requestAnimationFrame(raf);
        });

        return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            instance?.destroy();
        };
    }, [enabled]);

    return <div className="lenis-wrapper">{children}</div>;
}

export default SmoothScroll;
