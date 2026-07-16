'use client';

import { BarChart3, TrendingUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { cn } from '@/lib/utils';
import type { TrendMode } from './TrendChart';

const OPTIONS: { mode: TrendMode; icon: typeof BarChart3; labelKey: string }[] = [
    { mode: 'bar', icon: BarChart3, labelKey: 'chartBar' },
    { mode: 'line', icon: TrendingUp, labelKey: 'chartLine' },
];

/** Both axes: the control is horizontal, but a radio group answers to Up/Down either way. */
const STEP: Record<string, number> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
};

/**
 * Bar ⇄ line.
 *
 * A radiogroup rather than two buttons or a switch: these are two mutually exclusive views of
 * one dataset, which is exactly what radio semantics mean. A switch would imply on/off, and
 * a screen reader would announce "toggle, pressed" without ever saying what the alternative is.
 *
 * Which means the arrow keys have to work — "radio button, 1 of 2" instructs the reader to press
 * one. Selection follows focus and the group is one tab stop, matching `ThemeToggle`: two
 * segmented controls that announce the same role must not answer to different keys.
 *
 * The three strings come from `common`, not `analytics`. "Bar", "Line" and "Switch chart type"
 * describe the control, not the subject it happens to be sitting above — and a primitive two
 * layers below `features` that reaches into a business namespace can only be mounted by the one
 * page that owns it. Anywhere else it renders MISSING_MESSAGE into an `aria-label`, which fails
 * silently for everyone who can see the icons and completely for everyone who cannot. Its
 * siblings take their copy as props for the same reason; these are generic enough to be told.
 */
export function ChartModeToggle({
    mode,
    onChange,
    className,
}: {
    mode: TrendMode;
    onChange: (mode: TrendMode) => void;
    className?: string;
}) {
    const t = useTranslations('common');
    const groupRef = useRef<HTMLDivElement>(null);

    // Focus has to be moved by hand: the newly checked button is the only one with `tabindex="0"`
    // after this render, and the browser will not follow a selection it did not make.
    const select = (index: number) => {
        onChange(OPTIONS[index].mode);
        groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[index]?.focus();
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const step = STEP[event.key];
        const current = OPTIONS.findIndex((option) => option.mode === mode);

        const next =
            step !== undefined
                ? (current + step + OPTIONS.length) % OPTIONS.length
                : event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? OPTIONS.length - 1
                    : undefined;

        if (next === undefined) return;

        // Arrows inside a radio group select; they must not also scroll the page behind it.
        event.preventDefault();
        select(next);
    };

    return (
        <div
            ref={groupRef}
            role="radiogroup"
            aria-label={t('switchChart')}
            onKeyDown={onKeyDown}
            className={cn(
                'inline-flex items-center gap-0.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-0.5',
                className,
            )}
        >
            {OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = mode === option.mode;

                return (
                    <button
                        key={option.mode}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        tabIndex={active ? 0 : -1}
                        onClick={() => onChange(option.mode)}
                        className={cn(
                            'flex items-center gap-1.5 rounded-[var(--radius-xs)] px-2 py-1 text-xs',
                            'transition-colors duration-150 ease-[var(--ease-editorial)]',
                            'focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:outline-none',
                            active
                                ? 'bg-[var(--color-bg-card)] font-medium text-[var(--color-primary)] shadow-[var(--shadow-xs)]'
                                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
                        )}
                    >
                        <Icon aria-hidden className="size-3" />
                        {t(option.labelKey)}
                    </button>
                );
            })}
        </div>
    );
}
