'use client';

import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface Option<T extends string> {
    value: T;
    label: string;
    /** The tile's mark. Composed by the caller — an icon here, a letterform there. */
    visual: ReactNode;
}

interface OptionGroupProps<T extends string> {
    /** The group's accessible name. */
    label: string;
    value: T;
    options: readonly Option<T>[];
    onChange: (value: T) => void;
    className?: string;
}

/**
 * A radiogroup of labelled tiles.
 *
 * Base UI's RadioGroup rather than a repeat of the topbar toggle's hand-rolled `role="radio"`
 * buttons. A radiogroup is *one* tab stop whose selection moves under the arrow keys; a row of
 * buttons is n tab stops and no arrow keys. The compact toggle gets away with that because it is
 * three icons in a corner — on a settings page the control is the content, and a keyboard user
 * choosing a theme should not have to know that Tab means "next theme".
 *
 * Selection is never carried by colour alone (WCAG 1.4.1): the checked tile also gains a brass
 * check mark, so the state survives a greyscale screenshot and a colour-blind reader.
 */
export function OptionGroup<T extends string>({
    label,
    value,
    options,
    onChange,
    className,
}: OptionGroupProps<T>) {
    return (
        <RadioGroup
            value={value}
            onValueChange={(next: T) => onChange(next)}
            aria-label={label}
            className={cn('grid gap-2', className)}
        >
            {options.map((option) => (
                <Radio.Root
                    key={option.value}
                    value={option.value}
                    aria-label={option.label}
                    className={cn(
                        'relative flex cursor-pointer select-none flex-col items-center justify-center gap-2',
                        'rounded-[var(--radius-sm)] border px-3 py-4 text-center',
                        'transition-[background-color,border-color,color] duration-150 ease-[var(--ease-editorial)]',
                        'outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]',
                        'focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-card)]',
                        'border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text-muted)]',
                        'hover:border-[var(--color-accent)]/60 hover:bg-[var(--color-bg-elevated)]',
                        'hover:text-[var(--color-text-primary)]',
                        'data-[checked]:border-[var(--color-accent)]',
                        'data-[checked]:bg-[var(--color-accent)]/[0.08]',
                        'data-[checked]:text-[var(--color-text-primary)]',
                    )}
                >
                    <Radio.Indicator
                        className="absolute right-1.5 top-1.5 text-[var(--color-accent-dark)]"
                    >
                        <Check aria-hidden className="size-3" />
                    </Radio.Indicator>

                    <span aria-hidden className="grid h-5 place-items-center">
                        {option.visual}
                    </span>
                    <span className="text-xs font-medium leading-none">{option.label}</span>
                </Radio.Root>
            ))}
        </RadioGroup>
    );
}
