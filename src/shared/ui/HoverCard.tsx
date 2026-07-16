'use client';

import { PreviewCard } from '@base-ui/react/preview-card';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * A hover modal: detail on demand, without leaving the row.
 *
 * A moderator scanning a table of 200 orders needs to answer "who is this customer?" without
 * losing their place. A navigation would cost them the scroll position and every filter they
 * set; a tooltip can only hold a string. A preview card holds real content and returns them to
 * exactly where they were.
 *
 * Built on Base UI's PreviewCard rather than a hover handler because the accessible behaviour
 * is the hard part and is easy to get subtly wrong: it opens on focus as well as hover (so
 * keyboard users get the same information), closes on Escape, survives the cursor travelling
 * diagonally across the gap to the popup, and never traps focus.
 */
const TRIGGER_CLASS =
    'cursor-help rounded-[var(--radius-xs)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]';

interface HoverCardProps {
    trigger: ReactNode;
    children: ReactNode;
    /**
     * The element the trigger renders as. `span` (the default) is phrasing content — correct
     * inline, in a table cell or beside a name. Pass `div` when the trigger holds block content
     * such as a card or an article, because flow content inside a `<span>` is invalid markup.
     */
    as?: 'span' | 'div';
    side?: 'top' | 'bottom' | 'left' | 'right';
    align?: 'start' | 'center' | 'end';
    className?: string;
    /** Layout classes for the trigger element itself — e.g. `h-full` for a grid item. */
    triggerClassName?: string;
}

export function HoverCard({
    trigger,
    children,
    as = 'span',
    side = 'top',
    align = 'center',
    className,
    triggerClassName,
}: HoverCardProps) {
    /**
     * `tabIndex` is load-bearing, not decoration. Base UI's trigger defaults to an `<a>`;
     * overriding `render` to a span or div takes that element's focusability away with it, and
     * Base UI injects no tabIndex of its own. Without this the popup opens on hover only — the
     * focus-visible ring below would be dead code, and every KPI explanation, product detail and
     * customer card here would be unreachable without a mouse (WCAG 2.1.1).
     */
    const triggerProps = {
        tabIndex: 0,
        className: cn(TRIGGER_CLASS, triggerClassName),
    };

    return (
        <PreviewCard.Root>
            <PreviewCard.Trigger
                render={as === 'div' ? <div {...triggerProps} /> : <span {...triggerProps} />}
            >
                {trigger}
            </PreviewCard.Trigger>

            <PreviewCard.Portal>
                <PreviewCard.Positioner side={side} align={align} sideOffset={8} collisionPadding={12}>
                    <PreviewCard.Popup
                        className={cn(
                            'z-50 w-72 origin-[var(--transform-origin)] rounded-[var(--radius-md)]',
                            'border border-[var(--color-border-strong)] bg-[var(--color-bg-card)]',
                            'p-3.5 shadow-[var(--shadow-lg)]',
                            'transition-[transform,opacity] duration-150 ease-[var(--ease-editorial)]',
                            'data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
                            'data-[ending-style]:scale-95 data-[ending-style]:opacity-0',
                            className,
                        )}
                    >
                        {children}
                    </PreviewCard.Popup>
                </PreviewCard.Positioner>
            </PreviewCard.Portal>
        </PreviewCard.Root>
    );
}
