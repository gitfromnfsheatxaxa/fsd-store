'use client';

import type { TooltipContentProps } from 'recharts';
import { formatCompact, formatCurrency } from '@/src/shared/lib/format';

export type ValueKind = 'currency' | 'count';

/**
 * The chart hover modal.
 *
 * Recharts' stock tooltip is a white box with a black border — it would be the one element on
 * the page that ignores the design system, and it goes white-on-white in dark mode. This one is
 * built from the same tokens as `HoverCard`, so hovering a bar and hovering a table row feel
 * like the same gesture.
 *
 * It also reads values properly: `$12,400` for money, `1.2k` for counts, rather than Recharts'
 * raw `12400.000000001`.
 *
 * Rendered via `<Tooltip content={props => <ChartTooltip {...props} kind="…" />} />` — the
 * function form, because the element form cannot carry an extra prop without TypeScript
 * demanding every injected Recharts prop at the call site.
 *
 * Props use Recharts' *default* generics (`ValueType`/`NameType`) rather than the narrower
 * `<number, string>`: a `<Tooltip>` inside `<PieChart>` has no series to infer from and falls
 * back to the wide type. Accepting the wide type makes one tooltip work in every chart, and
 * costs nothing — the value is coerced with `Number()` below regardless.
 */
export function ChartTooltip({
    active,
    payload,
    label,
    kind = 'count',
}: TooltipContentProps & { kind?: ValueKind }) {
    if (!active || !payload?.length) return null;

    const format = (value: number) =>
        kind === 'currency' ? formatCurrency(value) : formatCompact(value);

    return (
        <div className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-card)] px-3 py-2 shadow-[var(--shadow-md)]">
            {label !== undefined && <p className="eyebrow mb-1.5 text-[0.55rem]">{String(label)}</p>}

            <ul className="space-y-1">
                {payload.map((entry, index) => (
                    <li key={index} className="flex items-center gap-2 text-xs">
                        <span
                            aria-hidden
                            className="size-2 shrink-0 rounded-full"
                            style={{ background: entry.color }}
                        />
                        <span className="text-[var(--color-text-muted)]">{String(entry.name ?? '')}</span>
                        <span className="tabular ml-auto font-medium text-[var(--color-text-primary)]">
                            {format(Number(entry.value ?? 0))}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
