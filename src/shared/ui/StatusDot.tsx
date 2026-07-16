import { cn } from '@/lib/utils';

export type StatusTone = 'positive' | 'progress' | 'waiting' | 'neutral' | 'critical';

/**
 * Status pill: a dot, a word, a hairline.
 *
 * Colour alone must never carry meaning (WCAG 1.4.1) — a red/green-blind moderator would read
 * `delivered` and `cancelled` as the same chip. The label always ships alongside the dot, and
 * the dot's tone is a redundant cue rather than the signal itself.
 */
const TONE_STYLES: Record<StatusTone, { dot: string; text: string; ring: string }> = {
    positive: {
        dot: 'bg-[var(--tone-positive)]',
        text: 'text-[var(--tone-positive-ink)]',
        ring: 'ring-[var(--tone-positive)]/25',
    },
    progress: {
        dot: 'bg-[var(--color-primary)]',
        text: 'text-[var(--color-primary)]',
        ring: 'ring-[var(--color-primary)]/25',
    },
    waiting: {
        dot: 'bg-[var(--color-accent)]',
        text: 'text-[var(--color-accent-dark)]',
        ring: 'ring-[var(--color-accent)]/30',
    },
    neutral: {
        dot: 'bg-[var(--color-text-muted)]',
        text: 'text-[var(--color-text-muted)]',
        ring: 'ring-[var(--color-border-strong)]',
    },
    critical: {
        dot: 'bg-[var(--tone-critical)]',
        text: 'text-[var(--tone-critical-ink)]',
        ring: 'ring-[var(--tone-critical)]/25',
    },
};

interface StatusDotProps {
    tone: StatusTone;
    label: string;
    className?: string;
}

export function StatusDot({ tone, label, className }: StatusDotProps) {
    const style = TONE_STYLES[tone];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
                style.text,
                style.ring,
                className,
            )}
        >
            <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', style.dot)} />
            {label}
        </span>
    );
}
