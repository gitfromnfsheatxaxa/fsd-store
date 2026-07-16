'use client';

import { Dialog } from '@base-ui/react/dialog';
import { Menu, Search, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { NAV_ITEMS } from '@/src/shared/config/navigation';
import { AdminButton } from '@/src/shared/ui/AdminButton';
import { ThemeToggle } from '@/src/features/theme';
import { useCommandPaletteStore } from '@/src/features/command-palette';
import { SidebarNav } from './SidebarNav';

/**
 * The topbar: page title, palette trigger, theme toggle — and the mobile drawer.
 *
 * The title is derived from the route rather than passed down, so a page can never render a
 * heading that disagrees with the nav item that is highlighted.
 */
export function DashboardTopbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const pathname = usePathname();
    const t = useTranslations('nav');
    const tc = useTranslations('common');
    const openPalette = useCommandPaletteStore((state) => state.open);

    const current = NAV_ITEMS.find(
        (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    );

    return (
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-[var(--color-border)] bg-[var(--color-bg)]/85 px-4 backdrop-blur-xl md:px-6">
            {/* Mobile: drawer trigger. Base UI's Dialog handles the focus trap, the Escape
                key, scroll locking and returning focus to this button on close — all things a
                hand-rolled drawer gets wrong. */}
            <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
                <Dialog.Trigger
                    render={
                        <AdminButton variant="ghost" size="icon-sm" aria-label={t('openMenu')} className="lg:hidden">
                            <Menu aria-hidden />
                        </AdminButton>
                    }
                />

                <Dialog.Portal>
                    <Dialog.Backdrop className="fixed inset-0 z-40 bg-[var(--color-primary-dark)]/25 backdrop-blur-sm transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
                    <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-[17rem] flex-col border-r border-[var(--color-border)] bg-[var(--color-bg-elevated)] transition-transform duration-250 ease-[var(--ease-editorial)] data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full">
                        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--color-border)] px-4">
                            <Dialog.Title className="heading-primary text-lg text-[var(--color-primary)]">
                                NovaStore
                            </Dialog.Title>
                            <Dialog.Close
                                render={
                                    <AdminButton variant="ghost" size="icon-sm" aria-label={t('closeMenu')}>
                                        <X aria-hidden />
                                    </AdminButton>
                                }
                            />
                        </div>

                        <div className="flex-1 overflow-y-auto px-3 py-5">
                            <SidebarNav onNavigate={() => setMenuOpen(false)} />
                        </div>

                        <div className="shrink-0 border-t border-[var(--color-border)] p-3">
                            <Link
                                href="/"
                                className="block rounded-[var(--radius-sm)] px-3 py-2 text-xs text-[var(--color-text-muted)] hover:bg-[var(--color-bg-card)] hover:text-[var(--color-text-primary)]"
                            >
                                {t('viewStorefront')}
                            </Link>
                        </div>
                    </Dialog.Popup>
                </Dialog.Portal>
            </Dialog.Root>

            <h1 className="heading-primary truncate text-base text-[var(--color-text-primary)]">
                {current ? t(current.key) : 'NovaStore'}
            </h1>

            <div className="ml-auto flex items-center gap-2">
                {/* Styled as a search field but is a button: it opens the palette rather than
                    accepting text, and presenting it as an input would promise typing that does
                    nothing. The shortcut hint is the affordance. */}
                <button
                    type="button"
                    onClick={openPalette}
                    className="group hidden h-9 w-56 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-card)] px-3 text-left text-sm text-[var(--color-text-muted)] transition-colors duration-150 hover:border-[var(--color-accent)] focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)] focus-visible:outline-none sm:flex"
                >
                    <Search aria-hidden className="size-3.5 shrink-0" />
                    <span className="flex-1 truncate">{tc('search')}…</span>
                    <kbd className="rounded border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] px-1.5 py-0.5 font-sans text-[0.65rem] text-[var(--color-text-muted)]">
                        ⌘K
                    </kbd>
                </button>

                <AdminButton
                    variant="ghost"
                    size="icon-sm"
                    aria-label={tc('commandPalette')}
                    onClick={openPalette}
                    className="sm:hidden"
                >
                    <Search aria-hidden />
                </AdminButton>

                <ThemeToggle />
            </div>
        </header>
    );
}
