'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useMemo } from 'react';
import { seriesColor } from '@/src/shared/config/chart-theme';
import { usePrefersReducedMotion } from '@/src/shared/hooks/usePrefersReducedMotion';
import { formatNumber } from '@/src/shared/lib/format';
import { ChartTooltip } from './ChartTooltip';
import type { Slice } from './types';

interface SharePieProps {
    data: Slice[];
    height?: number;
    /** Rendered in the ring's centre — the total the slices sum to. */
    centerLabel?: string;
}

/**
 * A donut, for composition.
 *
 * A donut rather than a full pie for two reasons: the hole gives the total a home (the one
 * number a reader wants before comparing parts), and it removes the wedge apexes, which is
 * where a pie's angles are hardest to judge.
 *
 * The legend is a real list beside the chart, not floating labels: labels on slices collide at
 * small percentages and are the reason most dashboard pies are unreadable. Every entry carries
 * its name, its count and its share, so the chart is legible even if colour is not perceived
 * at all — the visual is a summary of the list, not the only copy of the data.
 */
export function SharePie({ data, height = 260, centerLabel }: SharePieProps) {
    const total = useMemo(() => data.reduce((sum, slice) => sum + slice.value, 0), [data]);
    const reducedMotion = usePrefersReducedMotion();

    return (
        <div className="flex flex-col items-center gap-4 @md/panel:flex-row">
            <div className="relative w-full max-w-[220px] shrink-0">
                <ResponsiveContainer width="100%" height={height}>
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="value"
                            nameKey="name"
                            innerRadius="62%"
                            outerRadius="92%"
                            paddingAngle={2}
                            stroke="var(--color-bg-card)"
                            strokeWidth={2}
                            // Recharts sweeps the ring by tweening SVG geometry in JS, which the
                            // reduced-motion rule in `globals.css` cannot reach — the preference
                            // has to arrive as a prop or this is the one chart that ignores it.
                            isAnimationActive={!reducedMotion}
                            animationDuration={420}
                        >
                            {data.map((slice, index) => (
                                <Cell key={slice.name} fill={seriesColor(index)} />
                            ))}
                        </Pie>
                        <Tooltip content={(props) => <ChartTooltip {...props} kind="count" />} />
                    </PieChart>
                </ResponsiveContainer>

                {centerLabel && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="stat-figure text-xl text-[var(--color-primary)]">
                            {formatNumber(total)}
                        </span>
                        <span className="eyebrow text-[0.5rem]">{centerLabel}</span>
                    </div>
                )}
            </div>

            <ul role="list" className="w-full min-w-0 flex-1 space-y-1.5">
                {data.map((slice, index) => (
                    <li key={slice.name} className="flex items-center gap-2 text-xs">
                        <span
                            aria-hidden
                            className="size-2 shrink-0 rounded-full"
                            style={{ background: seriesColor(index) }}
                        />
                        <span className="min-w-0 flex-1 truncate capitalize text-[var(--color-text-primary)]">
                            {slice.name.replace(/-/g, ' ')}
                        </span>
                        <span className="tabular shrink-0 font-medium text-[var(--color-text-primary)]">
                            {formatNumber(slice.value)}
                        </span>
                        <span className="tabular w-10 shrink-0 text-right text-[var(--color-text-muted)]">
                            {total ? `${Math.round((slice.value / total) * 100)}%` : '0%'}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
