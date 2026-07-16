import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * The panel: the one surface every section of the dashboard sits on.
 *
 * Defined once so the whole page shares a single elevation story — a card that invents its own
 * radius or shadow is the "card-in-card" tell. Depth is a hairline plus a whisper of shadow,
 * not a glow: on cream paper a heavy drop shadow reads as dirt.
 */
export function Panel({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <section
            className={cn(
                'rounded-[var(--radius-md)] border border-[var(--color-border)]',
                'bg-[var(--color-bg-card)] shadow-[var(--shadow-xs)]',
                className,
            )}
        >
            {children}
        </section>
    );
}

interface PanelHeaderProps {
    title: string;
    /** Sits above the title as an eyebrow — context, not decoration. */
    eyebrow?: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}

export function PanelHeader({ title, eyebrow, description, action, className }: PanelHeaderProps) {
    return (
        <div
            className={cn(
                'flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-4 py-3.5 md:px-5',
                className,
            )}
        >
            <div className="min-w-0">
                {eyebrow && <p className="eyebrow mb-1 text-[0.6rem]">{eyebrow}</p>}
                <h2 className="heading-primary truncate text-sm text-[var(--color-text-primary)] md:text-base">
                    {title}
                </h2>
                {description && (
                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{description}</p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
