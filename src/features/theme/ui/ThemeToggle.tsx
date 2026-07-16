'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { cn } from '@/lib/utils';
import { THEMES, useThemeStore, type Theme } from '../model/theme-store';

const ICONS: Record<Theme, typeof Sun> = {
    light: Sun,
    dark: Moon,
    system: Monitor,
};

/** Both axes: the control is horizontal, but a radio group answers to Up/Down either way. */
const STEP: Record<string, number> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
};

/**
 * A three-way segmented control, not a two-way switch.
 *
 * `system` is a real, distinct choice — "follow my OS" is not the same instruction as "be
 * light right now", and a binary toggle silently destroys it the first time it is touched. The
 * TZ asks for all three, and radio semantics are what the control actually is.
 *
 * Announcing "radio button, 1 of 3" is a promise about the keyboard, not just a label: it tells
 * the reader to press an arrow. So the arrows are implemented — selection follows focus, which is
 * what APG prescribes for a group whose options are all cheap to apply. Tab is a single stop on
 * the group (roving `tabindex`) rather than three, because walking past a theme picker should not
 * cost three presses.
 */
export function ThemeToggle({ className }: { className?: string }) {
    const theme = useThemeStore((state) => state.theme);
    const setTheme = useThemeStore((state) => state.setTheme);
    const t = useTranslations('settings');
    const groupRef = useRef<HTMLDivElement>(null);

    // Focus has to be moved by hand: the newly checked button is the only one with `tabindex="0"`
    // after this render, and the browser will not follow a selection it did not make.
    const select = (option: Theme) => {
        setTheme(option);
        groupRef.current
            ?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
            [THEMES.indexOf(option)]?.focus();
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const step = STEP[event.key];
        const current = THEMES.indexOf(theme);

        // Wrapping, per APG — the ends of a three-item group are never far apart, and stopping
        // dead at `system` reads as a broken control rather than a boundary.
        const next =
            step !== undefined
                ? THEMES[(current + step + THEMES.length) % THEMES.length]
                : event.key === 'Home'
                  ? THEMES[0]
                  : event.key === 'End'
                    ? THEMES[THEMES.length - 1]
                    : undefined;

        if (!next) return;

        // Arrows inside a radio group select; they must not also scroll the page behind it.
        event.preventDefault();
        select(next);
    };

    return (
        <div
            ref={groupRef}
            role="radiogroup"
            aria-label={t('theme')}
            onKeyDown={onKeyDown}
            className={cn(
                'inline-flex items-center gap-0.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg-card)] p-0.5',
                className,
            )}
        >
            {THEMES.map((option) => {
                const Icon = ICONS[option];
                const active = theme === option;

                return (
                    <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={t(option)}
                        tabIndex={active ? 0 : -1}
                        onClick={() => setTheme(option)}
                        className={cn(
                            'grid size-7 place-items-center rounded-[var(--radius-xs)]',
                            'transition-colors duration-150 ease-[var(--ease-editorial)]',
                            'focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:outline-none',
                            active
                                ? 'bg-[var(--color-primary)] text-[var(--color-bg-card)] shadow-[var(--shadow-xs)]'
                                : 'text-[var(--color-text-muted)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]',
                        )}
                    >
                        <Icon aria-hidden className="size-3.5" />
                    </button>
                );
            })}
        </div>
    );
}
