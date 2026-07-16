/**
 * Number and date formatting.
 *
 * Centralised because a dashboard's credibility is mostly typography of numbers: a total that
 * reads `$1,284,392.14` in a card and `1284392.1400001` in a tooltip is the same bug the KPI
 * layer was designed to prevent.
 *
 * `Intl` formatters are cached — constructing one is genuinely expensive (locale data lookup),
 * and a table of 200 rows formatting 6 columns would otherwise build 1,200 of them per render.
 */

/**
 * Each formatter's options are fixed at authoring time, so the locale is the entire cache key and
 * there is nothing to serialise — one `Map` per shape beats one shared map keyed by a stringified
 * options bag. Unbounded on purpose: the key space is the locales the switcher offers.
 */
function byLocale<F>(build: (locale: string) => F): (locale: string) => F {
    const cache = new Map<string, F>();

    return (locale) => {
        let formatter = cache.get(locale);
        if (!formatter) {
            formatter = build(locale);
            cache.set(locale, formatter);
        }
        return formatter;
    };
}

const currencyFormatter = byLocale(
    (locale) =>
        new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
        }),
);

const priceFormatter = byLocale(
    (locale) =>
        new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }),
);

const compactFormatter = byLocale(
    (locale) => new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }),
);

const numberFormatter = byLocale((locale) => new Intl.NumberFormat(locale));

const percentFormatter = byLocale(
    (locale) =>
        new Intl.NumberFormat(locale, {
            style: 'percent',
            maximumFractionDigits: 1,
            signDisplay: 'exceptZero',
        }),
);

const dateFormatter = byLocale(
    (locale) =>
        new Intl.DateTimeFormat(locale, {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
        }),
);

/** Whole dollars. Cents on a revenue KPI are noise nobody reads. */
export function formatCurrency(value: number, locale = 'en-US'): string {
    return currencyFormatter(locale).format(value);
}

/** Cents kept — this is a line item, where they are the point. */
export function formatPrice(value: number, locale = 'en-US'): string {
    return priceFormatter(locale).format(value);
}

/** `12.4k` — keeps an axis tick from wrapping and stealing plot width. */
export function formatCompact(value: number, locale = 'en-US'): string {
    return compactFormatter(locale).format(value);
}

export function formatNumber(value: number, locale = 'en-US'): string {
    return numberFormatter(locale).format(value);
}

/** `+12.4%` / `−3.1%` — the sign is always explicit, because the direction is the message. */
export function formatPercent(fraction: number, locale = 'en-US'): string {
    return percentFormatter(locale).format(fraction);
}

export function formatDate(iso: string, locale = 'en-US'): string {
    return dateFormatter(locale).format(new Date(iso));
}
