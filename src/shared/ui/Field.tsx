'use client';

import { Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, type ReactNode, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Form primitives for the panel's toolbars.
 *
 * Every control here is label-bound via a generated id. A toolbar is where the temptation to
 * use a bare placeholder as the label is strongest — it looks tidier — but a placeholder
 * vanishes the moment someone types, so the field loses its accessible name exactly when it has
 * content worth describing. Visually-hidden labels keep the look and keep the semantics.
 */

interface SearchFieldProps {
    value: string;
    onChange: (value: string) => void;
    label: string;
    placeholder?: string;
    className?: string;
}

export function SearchField({ value, onChange, label, placeholder, className }: SearchFieldProps) {
    const id = useId();
    const t = useTranslations('common');

    return (
        <div className={cn('relative', className)}>
            <label htmlFor={id} className="sr-only">
                {label}
            </label>
            <Search
                aria-hidden
                className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[var(--color-text-muted)]"
            />
            <input
                id={id}
                type="search"
                value={value}
                placeholder={placeholder ?? label}
                onChange={(event) => onChange(event.target.value)}
                className={cn(
                    'h-8 w-full rounded-[var(--radius-xs)] border border-[var(--color-border-strong)]',
                    'bg-[var(--color-bg-card)] pl-8 pr-8 text-xs text-[var(--color-text-primary)]',
                    'transition-colors duration-150 placeholder:text-[var(--color-text-muted)]',
                    'hover:border-[var(--color-accent)]/60',
                    'focus-visible:border-[var(--color-accent)] focus-visible:ring-2',
                    'focus-visible:ring-[var(--color-accent)]/30 focus-visible:outline-none',
                    // Safari renders its own clear affordance that ignores the design system.
                    '[&::-webkit-search-cancel-button]:hidden',
                )}
            />
            {value && (
                <button
                    type="button"
                    onClick={() => onChange('')}
                    aria-label={t('clearField', { label: label.toLowerCase() })}
                    // 24px, not the 20px this used to be. It sits *inside* the input, which is
                    // itself a target, so the 2.5.8 spacing exception cannot rescue an undersized
                    // box here — the only way to clear the floor is to be the floor. The icon stays
                    // at 12px, so only the hit area grew.
                    className="absolute right-1.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:outline-none"
                >
                    <X aria-hidden className="size-3" />
                </button>
            )}
        </div>
    );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    /** Show the label above the control instead of only to assistive tech. */
    showLabel?: boolean;
    children: ReactNode;
}

/**
 * A native `<select>`.
 *
 * Deliberately not a custom listbox: the native control brings keyboard behaviour, typeahead,
 * and a platform-appropriate mobile picker (a wheel on iOS) for free, and none of that is worth
 * re-implementing to restyle a chevron on a filter that renders four options.
 */
export function SelectField({ label, showLabel = false, children, className, ...props }: SelectFieldProps) {
    const id = useId();

    return (
        <div className={cn('min-w-0', showLabel && 'space-y-1')}>
            <label htmlFor={id} className={showLabel ? 'eyebrow block text-[0.55rem]' : 'sr-only'}>
                {label}
            </label>
            <select
                id={id}
                className={cn(
                    'h-8 w-full rounded-[var(--radius-xs)] border border-[var(--color-border-strong)]',
                    'bg-[var(--color-bg-card)] px-2 text-xs text-[var(--color-text-primary)]',
                    'transition-colors duration-150 hover:border-[var(--color-accent)]/60',
                    'focus-visible:border-[var(--color-accent)] focus-visible:ring-2',
                    'focus-visible:ring-[var(--color-accent)]/30 focus-visible:outline-none',
                    className,
                )}
                {...props}
            >
                {children}
            </select>
        </div>
    );
}
