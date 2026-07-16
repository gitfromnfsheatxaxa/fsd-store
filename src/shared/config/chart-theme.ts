/**
 * The chart palette.
 *
 * Built from the brand's own two hues (navy, brass) plus the sage and stone already in the
 * token set — not a generic categorical ramp. A stock d3/tableau palette would be the single
 * loudest "this was generated" tell on the page: those hues have no relationship to cream
 * paper and would make the charts look pasted in from another product.
 *
 * Ordered so that adjacent slices alternate between the two brand hues and never sit at the
 * same lightness — the pie stays readable in greyscale and for a colour-blind reader, which
 * matters because a pie has no axis to fall back on. Categorical fills also carry a label in
 * the legend and the tooltip, so colour is never the only carrier (WCAG 1.4.1).
 *
 * Authored as `var()` references rather than literals so charts re-theme with the rest of the
 * panel when dark mode flips — SVG `fill`/`stroke` resolve CSS custom properties natively.
 */
export const CHART_SERIES = [
    'var(--color-primary)',
    'var(--color-accent)',
    'var(--color-primary-light)',
    'var(--color-accent-soft)',
    'var(--tone-positive)',
    'var(--color-text-muted)',
    'var(--color-border-strong)',
] as const;

export function seriesColor(index: number): string {
    return CHART_SERIES[index % CHART_SERIES.length];
}

/** Chrome shared by every chart: hairline grid, muted ticks, no axis lines. */
export const CHART_GRID = {
    stroke: 'var(--color-border)',
    strokeDasharray: '2 4',
} as const;

export const CHART_TICK = {
    fill: 'var(--color-text-muted)',
    fontSize: 11,
} as const;
