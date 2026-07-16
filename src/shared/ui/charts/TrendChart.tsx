'use client';

import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { CHART_GRID, CHART_TICK } from '@/src/shared/config/chart-theme';
import { usePrefersReducedMotion } from '@/src/shared/hooks/usePrefersReducedMotion';
import { formatCurrency, formatCompact, formatNumber } from '@/src/shared/lib/format';
import { ChartTooltip, type ValueKind } from './ChartTooltip';

export type TrendMode = 'bar' | 'line';

/**
 * The chart's data contract.
 *
 * Deliberately `label`/`value` rather than a generic over the caller's row type. The chart has
 * no business knowing whether it is plotting revenue or signups — callers project their data
 * down to this shape, which keeps the component honest and sidesteps Recharts' `dataKey`
 * generics, which do not accept an open `keyof T`.
 */
export interface TrendDatum {
    label: string;
    value: number;
}

interface TrendChartProps {
    data: TrendDatum[];
    /** Human name for the series — shown in the tooltip. */
    name: string;
    mode: TrendMode;
    kind?: ValueKind;
    height?: number;
    color?: string;
    /** Distinguishes the gradient `<defs>` id when several line charts share a page. */
    id?: string;
}

/**
 * The panel's one time-series chart, in two modes.
 *
 * Bar and line answer different questions about the same numbers — bars compare discrete
 * months ("was March bigger than April?"), a line reads continuous shape ("are we growing?").
 * A moderator wants both at different moments, so it is one chart with a toggle rather than
 * two charts competing for the same space.
 *
 * Line mode renders as an `AreaChart` with a heavy stroke over a soft wash: the fill gives the
 * eye magnitude under the curve, the stroke keeps it reading as a line. That also satisfies the
 * TZ's Area Chart requirement without adding a third shape for a moderator to learn.
 *
 * Colours arrive as `var()` references and are resolved by the SVG, so both modes re-theme on a
 * dark-mode flip with no JS and no re-render.
 *
 * Everything the plot says is also said in the `sr-only` table below it. Recharts' own
 * `accessibilityLayer` (on by default in 3.x) makes the tooltip keyboard-reachable, which is
 * worth having, but it is still a value revealed one hover at a time — it does not give a
 * non-visual reader the series. The table is the actual text alternative (WCAG 1.1.1), and it is
 * the reason the SVG can stay `aria-hidden`-shaped noise to a screen reader.
 */
export function TrendChart({
    data,
    name,
    mode,
    kind = 'count',
    height = 260,
    color = 'var(--color-primary)',
    id = 'trend',
}: TrendChartProps) {
    const gradientId = `trend-fill-${id}`;
    const reducedMotion = usePrefersReducedMotion();

    // The tooltip abbreviates (`12.4k`) to fit a hover card; the table has no width to fight for,
    // so it reads the number out in full.
    const readValue = (value: number) =>
        kind === 'currency' ? formatCurrency(value) : formatNumber(value);

    const axes = (
        <>
            <CartesianGrid {...CHART_GRID} vertical={false} />
            <XAxis
                dataKey="label"
                tick={CHART_TICK}
                tickLine={false}
                axisLine={{ stroke: 'var(--color-border)' }}
                dy={4}
            />
            <YAxis
                tick={CHART_TICK}
                tickLine={false}
                axisLine={false}
                width={44}
                tickFormatter={(value: number) => formatCompact(value)}
            />
            <Tooltip
                content={(props) => <ChartTooltip {...props} kind={kind} />}
                cursor={{ fill: 'var(--color-accent)', fillOpacity: 0.07 }}
            />
        </>
    );

    return (
        <>
            <ResponsiveContainer width="100%" height={height}>
                {mode === 'bar' ? (
                    <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                        {axes}
                        <Bar
                            dataKey="value"
                            name={name}
                            fill={color}
                            radius={[3, 3, 0, 0]}
                            maxBarSize={38}
                            animationDuration={420}
                            isAnimationActive={!reducedMotion}
                        />
                    </BarChart>
                ) : (
                    <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                        <defs>
                            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={color} stopOpacity={0.22} />
                                <stop offset="100%" stopColor={color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        {axes}
                        <Area
                            type="monotone"
                            dataKey="value"
                            name={name}
                            stroke={color}
                            strokeWidth={2}
                            fill={`url(#${gradientId})`}
                            dot={false}
                            activeDot={{
                                r: 4,
                                fill: color,
                                stroke: 'var(--color-bg-card)',
                                strokeWidth: 2,
                            }}
                            animationDuration={420}
                            isAnimationActive={!reducedMotion}
                        />
                    </AreaChart>
                )}
            </ResponsiveContainer>

            {/* Row headers and a caption, no column headers: the caption already names the series,
                so a "Value" header would only add a word to every row a reader hears. `sr-only` is
                positioned out, not `display: none` — the latter would take it out of the
                accessibility tree along with the layout. */}
            <table className="sr-only">
                <caption>{name}</caption>
                <tbody>
                    {data.map((datum) => (
                        <tr key={datum.label}>
                            <th scope="row">{datum.label}</th>
                            <td>{readValue(datum.value)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
