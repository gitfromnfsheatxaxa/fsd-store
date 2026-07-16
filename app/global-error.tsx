'use client';

import { Fraunces, Hanken_Grotesk } from 'next/font/google';
import { AlertOctagon, ArrowLeft, RotateCw } from 'lucide-react';
import { AdminButton } from '@/src/shared/ui/AdminButton';
import { ThemeScript } from '@/src/features/theme/ui/ThemeScript';
// This file replaces the root layout when it renders, so it inherits nothing: no stylesheet, no
// fonts, no providers. The tokens are imported here rather than the page being written in raw hex,
// because a 500 page in colours that exist nowhere else in the product is how you tell a reader
// they have left your app and landed on a server default.
import './globals.css';

// The root layout's fonts, re-declared for the same reason. `next/font` scopes a font to the
// component that loads it; without this the token stacks (`var(--font-display), Georgia, …`)
// resolve to nothing and the page falls back to the browser's default face.
const display = Fraunces({
    subsets: ['latin'],
    weight: ['400', '600'],
    variable: '--font-display',
    display: 'swap',
});

const body = Hanken_Grotesk({
    subsets: ['latin'],
    weight: ['400', '500'],
    variable: '--font-body',
    display: 'swap',
});

interface GlobalErrorProps {
    error: Error & { digest?: string };
    unstable_retry: () => void;
}

/**
 * The 500 (TZ: «Страницу 500»).
 *
 * Reached only when the root layout itself throws — by then `next-intl` has no provider, so the
 * copy is hardcoded English rather than a `t()` call that would throw a second error inside the
 * handler for the first. It mirrors `errors.serverTitle` / `errors.serverBody`; if those are
 * retranslated, this file has to be edited by hand. That is the price of a boundary that cannot
 * depend on anything.
 *
 * `metadata` cannot be exported from a Client Component, so the tab title is React's `<title>`.
 */
export default function GlobalError({ error, unstable_retry }: GlobalErrorProps) {
    return (
        // `suppressHydrationWarning`: ThemeScript sets `dark` on this element before React sees it.
        <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
            <body className="antialiased">
                {/* First child of <body> so it runs during parse, before anything paints. Without
                    it this page has no theme logic at all, and a reader in dark mode would take a
                    full-brightness cream page to the face at the worst possible moment. */}
                <ThemeScript />

                <title>Something went wrong · NovaStore Admin</title>

                <main className="grid min-h-dvh place-items-center bg-[var(--color-bg)] px-4 py-10">
                    <div
                        role="alert"
                        className="w-full max-w-[34rem] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-[var(--shadow-xs)]"
                    >
                        <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                            <span className="grid size-11 place-items-center rounded-full bg-[var(--tone-critical)]/10 ring-1 ring-[var(--tone-critical)]/25">
                                <AlertOctagon aria-hidden className="size-5 text-[var(--tone-critical-ink)]" />
                            </span>

                            <div className="space-y-1.5">
                                <h1 className="heading-primary text-xl text-[var(--color-text-primary)]">
                                    Something broke on our side
                                </h1>
                                <p className="mx-auto max-w-[46ch] text-sm leading-relaxed text-[var(--color-text-muted)]">
                                    An unexpected error occurred. Retrying often clears it — if it
                                    persists, the reference below identifies the failure in our logs.
                                </p>
                            </div>

                            <div className="mt-1 flex flex-wrap justify-center gap-2">
                                <AdminButton variant="solid" onClick={() => unstable_retry()}>
                                    <RotateCw aria-hidden />
                                    Try again
                                </AdminButton>
                                {/* A plain anchor, not `next/link`: the premise of this page is that
                                    the app's root failed to render, so a soft navigation would be
                                    asking the thing that just broke to carry the reader out. A
                                    document load is the one exit that cannot fail the same way. */}
                                <AdminButton variant="outline" render={<a href="/dashboard" />}>
                                    <ArrowLeft aria-hidden />
                                    Back to dashboard
                                </AdminButton>
                            </div>

                            {error.digest && (
                                <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                                    Reference{' '}
                                    <code className="tabular rounded-[var(--radius-xs)] bg-[var(--color-bg-elevated)] px-1.5 py-0.5 text-[var(--color-text-primary)]">
                                        {error.digest}
                                    </code>
                                </p>
                            )}
                        </div>
                    </div>
                </main>
            </body>
        </html>
    );
}
