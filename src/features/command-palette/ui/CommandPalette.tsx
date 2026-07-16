'use client';

import { Dialog } from '@base-ui/react/dialog';
import { CornerDownLeft, Moon, Search, Sun } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef } from 'react';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from '@/src/shared/config/navigation';
import { useThemeStore } from '@/src/features/theme/@x/command-palette';
import { useCommandPaletteStore } from '../model/palette-store';

interface Command {
    id: string;
    label: string;
    hint: string;
    icon: typeof Search;
    run: () => void;
}

/**
 * ⌘K command palette.
 *
 * On a panel with six sections and a moderator who lives here all day, the palette is the
 * fastest path to anything — and it is a real accessibility win, since it is reachable with one
 * chord from anywhere and needs no pointer at all.
 *
 * The list is built from `NAV_ITEMS`, the same source the sidebar reads, so a new section
 * appears here for free rather than being forgotten.
 */
export function CommandPalette() {
    const { isOpen, query, activeIndex, setQuery, setActiveIndex, close, toggle } =
        useCommandPaletteStore();
    const listRef = useRef<HTMLDivElement>(null);

    const router = useRouter();
    const t = useTranslations('nav');
    const ts = useTranslations('settings');
    const tc = useTranslations('common');
    const setTheme = useThemeStore((state) => state.setTheme);
    const resolved = useThemeStore((state) => state.resolved);

    const commands = useMemo<Command[]>(() => {
        const navigation: Command[] = NAV_ITEMS.map((item) => ({
            id: `nav:${item.href}`,
            label: t(item.key),
            hint: item.href,
            icon: item.icon,
            run: () => router.push(item.href),
        }));

        const next = resolved === 'dark' ? 'light' : 'dark';
        return [
            ...navigation,
            {
                id: 'theme:toggle',
                label: `${ts('theme')} → ${ts(next)}`,
                hint: ts('appearance'),
                icon: resolved === 'dark' ? Sun : Moon,
                run: () => setTheme(next),
            },
        ];
    }, [t, ts, router, setTheme, resolved]);

    const results = useMemo(() => {
        const needle = query.trim().toLowerCase();
        if (!needle) return commands;
        return commands.filter(
            (command) =>
                command.label.toLowerCase().includes(needle) ||
                command.hint.toLowerCase().includes(needle),
        );
    }, [commands, query]);

    // Global ⌘K / Ctrl+K. Bound on the document because the palette must be reachable from any
    // page without every page knowing it exists.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                toggle();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [toggle]);

    // Keep the highlighted row in view when arrowing past the fold.
    useEffect(() => {
        listRef.current
            ?.querySelector(`[data-index="${activeIndex}"]`)
            ?.scrollIntoView({ block: 'nearest' });
    }, [activeIndex]);

    const runAt = (index: number) => {
        const command = results[index];
        if (!command) return;
        close();
        command.run();
    };

    /**
     * The input keeps focus while the list is driven by arrows — the pattern every palette
     * uses. `aria-activedescendant` is what makes that legible to a screen reader: focus stays
     * on the combobox, but the highlighted option is still announced.
     */
    const onKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((activeIndex + 1) % Math.max(results.length, 1));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((activeIndex - 1 + results.length) % Math.max(results.length, 1));
        } else if (event.key === 'Enter') {
            event.preventDefault();
            runAt(activeIndex);
        }
    };

    return (
        <Dialog.Root open={isOpen} onOpenChange={(open) => !open && close()}>
            <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 z-50 bg-[var(--color-primary-dark)]/30 backdrop-blur-sm transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />

                <Dialog.Popup className="fixed left-1/2 top-[12vh] z-50 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-card)] shadow-[var(--shadow-lg)] transition-[opacity,transform] duration-150 ease-[var(--ease-editorial)] data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
                    <Dialog.Title className="sr-only">{tc('commandPalette')}</Dialog.Title>

                    <div className="flex items-center gap-2.5 border-b border-[var(--color-border)] px-4">
                        <Search aria-hidden className="size-4 shrink-0 text-[var(--color-text-muted)]" />
                        <input
                            autoFocus
                            type="text"
                            role="combobox"
                            aria-expanded
                            aria-controls="palette-list"
                            aria-activedescendant={results[activeIndex] ? `palette-${results[activeIndex].id}` : undefined}
                            aria-label={tc('commandPalette')}
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            onKeyDown={onKeyDown}
                            placeholder={`${tc('search')}…`}
                            className="h-12 flex-1 bg-transparent text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
                        />
                        <kbd className="rounded border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] px-1.5 py-0.5 font-sans text-[0.65rem] text-[var(--color-text-muted)]">
                            ESC
                        </kbd>
                    </div>

                    <div ref={listRef} id="palette-list" role="listbox" aria-label={tc('commandPalette')} className="max-h-72 overflow-y-auto p-1.5">
                        {results.length === 0 ? (
                            <p className="px-3 py-8 text-center text-sm text-[var(--color-text-muted)]">
                                {tc('noResults')}
                            </p>
                        ) : (
                            results.map((command, index) => {
                                const Icon = command.icon;
                                const active = index === activeIndex;

                                return (
                                    <div
                                        key={command.id}
                                        id={`palette-${command.id}`}
                                        data-index={index}
                                        role="option"
                                        aria-selected={active}
                                        onClick={() => runAt(index)}
                                        onMouseEnter={() => setActiveIndex(index)}
                                        className={cn(
                                            'flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm',
                                            active
                                                ? 'bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)]'
                                                : 'text-[var(--color-text-muted)]',
                                        )}
                                    >
                                        <Icon
                                            aria-hidden
                                            className={cn(
                                                'size-4 shrink-0',
                                                active ? 'text-[var(--color-accent)]' : '',
                                            )}
                                        />
                                        <span className="flex-1 truncate">{command.label}</span>
                                        <span className="truncate text-xs text-[var(--color-text-muted)]">
                                            {command.hint}
                                        </span>
                                        {active && (
                                            <CornerDownLeft
                                                aria-hidden
                                                className="size-3 shrink-0 text-[var(--color-text-muted)]"
                                            />
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
