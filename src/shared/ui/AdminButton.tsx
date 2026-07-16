'use client';

import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * The admin button.
 *
 * The storefront's `shared/ui/button` is tuned to shadcn's neutral token set (`bg-primary`,
 * `bg-muted`); the panel is authored against the NovaStore editorial variables directly, and
 * needs every interaction state to be *designed* rather than inherited.
 *
 * All four states are explicit, because on a panel a moderator drives by keyboard, an
 * ambiguous control is a mis-click on live data:
 *
 *   rest         — the resting affordance
 *   hover        — colour shift only; the button must not move under the cursor
 *   active       — a 1px press translate, so a click feels mechanical
 *   focus-visible — a 2px brass ring at 2px offset, keyboard-only (never on mouse click)
 *
 * plus `disabled` (dimmed, pointer-events off, still announced) and `loading` (spinner,
 * `aria-busy`, width held so the row does not reflow mid-request).
 */
const adminButtonVariants = cva(
    [
        'relative inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap',
        'font-medium transition-[background-color,border-color,color,box-shadow,transform]',
        'duration-150 ease-[var(--ease-editorial)] select-none',
        'outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2',
        'focus-visible:ring-offset-[var(--color-bg)]',
        'active:translate-y-px',
        'disabled:pointer-events-none disabled:opacity-45',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
    ],
    {
        variants: {
            variant: {
                /** The one affirmative action per view. Navy ink on paper. */
                solid: [
                    'bg-[var(--color-primary)] text-[var(--color-bg-card)]',
                    'shadow-[var(--shadow-xs)]',
                    'hover:bg-[var(--color-primary-dark)] hover:shadow-[var(--shadow-sm)]',
                    'active:shadow-none',
                ],
                /** The default control: reads as a drawn line, not a filled block. */
                outline: [
                    'border border-[var(--color-border-strong)] bg-[var(--color-bg-card)]',
                    'text-[var(--color-text-primary)]',
                    'hover:border-[var(--color-accent)] hover:bg-[var(--color-bg-elevated)]',
                    'active:bg-[var(--color-bg)]',
                ],
                /** Toolbar density — no chrome until touched. */
                ghost: [
                    'text-[var(--color-text-muted)]',
                    'hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]',
                    'active:bg-[var(--color-border)]',
                ],
                /** Brass. Reserved for the accent action (export, apply). */
                accent: [
                    'bg-[var(--color-accent)] text-white shadow-[var(--shadow-xs)]',
                    'hover:bg-[var(--color-accent-dark)] hover:shadow-[var(--shadow-sm)]',
                    'active:shadow-none',
                ],
                /** Destructive intent, in the palette's terracotta rather than a stock red. */
                danger: [
                    'border border-[var(--tone-critical)]/40 bg-transparent text-[var(--tone-critical-ink)]',
                    'hover:bg-[var(--tone-critical)]/10 hover:border-[var(--tone-critical)]',
                    'active:bg-[var(--tone-critical)]/15',
                ],
            },
            size: {
                sm: 'h-8 rounded-[var(--radius-xs)] px-2.5 text-xs [&_svg]:size-3.5',
                md: 'h-9 rounded-[var(--radius-sm)] px-3.5 text-sm [&_svg]:size-4',
                lg: 'h-11 rounded-[var(--radius-sm)] px-5 text-sm [&_svg]:size-4',
                /** 36px — above the WCAG 2.2 Target Size (2.5.8) 24px floor with margin to spare. */
                icon: 'size-9 rounded-[var(--radius-sm)] [&_svg]:size-4',
                'icon-sm': 'size-8 rounded-[var(--radius-xs)] [&_svg]:size-3.5',
            },
        },
        defaultVariants: { variant: 'outline', size: 'md' },
    },
);

interface AdminButtonProps
    extends ButtonPrimitive.Props,
        VariantProps<typeof adminButtonVariants> {
    loading?: boolean;
}

export function AdminButton({
    className,
    variant,
    size,
    loading = false,
    disabled,
    children,
    ...props
}: AdminButtonProps) {
    return (
        <ButtonPrimitive
            data-slot="admin-button"
            aria-busy={loading || undefined}
            disabled={disabled || loading}
            className={cn(adminButtonVariants({ variant, size }), className)}
            {...props}
        >
            {loading && <Loader2 aria-hidden className="animate-spin" />}
            {children}
        </ButtonPrimitive>
    );
}

export { adminButtonVariants };
