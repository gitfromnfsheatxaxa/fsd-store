/**
 * The reference clock for every derived date in the app.
 *
 * Derivations must not read the wall clock directly. If they did, two components rendering a
 * millisecond apart could land either side of a day boundary and disagree — the KPI card would
 * count an order in "this month" that the chart put in "last month". Anchoring to the start of
 * the current UTC day, resolved once at module load, makes every derivation in a session agree
 * with every other while still advancing day to day.
 */
const now = new Date();

export const REFERENCE_EPOCH = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

const MS_PER_DAY = 86_400_000;

/** How many month buckets the analytics window spans — the width of every trend chart. */
export const ANALYTICS_MONTHS = 12;

/** Month buckets (oldest → newest) covering the analytics window, aligned to month starts. */
export function monthBuckets(
    count = ANALYTICS_MONTHS,
): { key: string; label: string; start: number; end: number }[] {
    const anchor = new Date(REFERENCE_EPOCH);
    const buckets: { key: string; label: string; start: number; end: number }[] = [];

    for (let offset = count - 1; offset >= 0; offset -= 1) {
        const start = Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() - offset, 1);
        const end = Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() - offset + 1, 1);
        const date = new Date(start);
        buckets.push({
            key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`,
            label: date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
            start,
            end,
        });
    }
    return buckets;
}

/** The oldest instant the analytics window covers: the start of the oldest month bucket. */
export const ANALYTICS_WINDOW_START = monthBuckets()[0].start;

/**
 * How far back every derived date reaches, in days.
 *
 * Measured from the buckets rather than fixed at 365, because the two must agree *exactly*.
 * Twelve calendar-month buckets begin on the 1st of the oldest month, which is never precisely
 * 365 days back — so a hardcoded 365 derives dates into a sliver that starts before the first
 * bucket. Records there are counted by the KPI cards (which reduce over every record) but land
 * in no bucket, so the bars beneath provably sum to less than the tile above them. Deriving the
 * span from the buckets closes the gap by construction rather than by arithmetic that has to be
 * kept in sync by hand.
 */
export const ANALYTICS_WINDOW_DAYS = (REFERENCE_EPOCH - ANALYTICS_WINDOW_START) / MS_PER_DAY;

/** The month key (`2026-07`) an ISO timestamp falls into. */
export function monthKeyOf(iso: string): string {
    const date = new Date(iso);
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Compact relative time ("3h ago", "2d ago") for activity feeds. */
export function relativeTime(iso: string, locale = 'en'): string {
    const diffMs = REFERENCE_EPOCH + 86_400_000 - new Date(iso).getTime();
    const minutes = Math.round(diffMs / 60_000);

    const format = (value: number, unit: Intl.RelativeTimeFormatUnit) =>
        new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'narrow' }).format(-value, unit);

    if (minutes < 60) return format(Math.max(minutes, 1), 'minute');
    if (minutes < 1440) return format(Math.round(minutes / 60), 'hour');
    if (minutes < 43_200) return format(Math.round(minutes / 1440), 'day');
    return format(Math.round(minutes / 43_200), 'month');
}
