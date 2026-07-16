/**
 * Deterministic pseudo-randomness.
 *
 * The dummyjson API ships no dates and no statuses, so the dashboard has to derive them.
 * Deriving them with `Math.random()` would be a bug, not a shortcut: values would change on
 * every render, so charts would flicker, KPI cards would disagree with the tables they
 * summarise, and server markup would diverge from client markup into a hydration error.
 *
 * Instead every derived value is a pure function of a stable seed string (usually an entity
 * id). Same seed in, same value out — across reloads, across SSR/client, across sessions.
 *
 * xmur3 (string -> 32-bit seed) + mulberry32 (seed -> uniform float) are used because they are
 * tiny, dependency-free, and have well-distributed output — far better than the `sin(x) * 1e4`
 * trick, which visibly clusters.
 */

/** Hash a string into a well-mixed 32-bit seed generator. */
function xmur3(str: string): () => number {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i += 1) {
        h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
        h = (h << 13) | (h >>> 19);
    }
    return () => {
        h = Math.imul(h ^ (h >>> 16), 2246822507);
        h = Math.imul(h ^ (h >>> 13), 3266489909);
        h ^= h >>> 16;
        return h >>> 0;
    };
}

/** 32-bit PRNG: seed -> generator of uniform floats in [0, 1). */
function mulberry32(seed: number): () => number {
    let a = seed;
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * A reusable generator for a seed. Use when one seed must produce several correlated values;
 * successive calls advance the sequence.
 */
export function rngFrom(seed: string): () => number {
    return mulberry32(xmur3(seed)());
}

/** A single stable float in [0, 1) for a seed. */
export function unitFrom(seed: string): number {
    return rngFrom(seed)();
}

/** A stable integer in [min, max] inclusive. */
export function intBetween(seed: string, min: number, max: number): number {
    return min + Math.floor(unitFrom(seed) * (max - min + 1));
}

/** A stable element of a non-empty list. */
export function pick<T>(seed: string, items: readonly T[]): T {
    if (items.length === 0) throw new Error(`pick(): empty list for seed "${seed}"`);
    return items[Math.floor(unitFrom(seed) * items.length)];
}

/**
 * A stable element of a weighted list — lets a distribution look realistic
 * (most orders delivered, few cancelled) instead of uniformly flat.
 */
export function weightedPick<T>(seed: string, entries: readonly (readonly [T, number])[]): T {
    const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
    if (total <= 0) throw new Error(`weightedPick(): non-positive weight total for seed "${seed}"`);

    let threshold = unitFrom(seed) * total;
    for (const [value, weight] of entries) {
        threshold -= weight;
        if (threshold < 0) return value;
    }
    return entries[entries.length - 1][0];
}

/**
 * A stable ISO timestamp within the last `days`, biased toward the present by `recencyBias`
 * (1 = uniform, >1 = weighted recent) so activity feeds and revenue curves trend the way a
 * growing store's would.
 *
 * `now` is injected rather than read from the clock so the value stays pure and testable; callers
 * pass the stable epoch from `shared/lib/time.ts` (`REFERENCE_EPOCH`), which resolves once at
 * module load. Reading `Date.now()` in here instead would mean two components rendering a
 * millisecond apart could land either side of a day boundary and disagree.
 */
export function dateWithin(seed: string, now: number, days: number, recencyBias = 1): string {
    const skew = Math.pow(unitFrom(seed), recencyBias);
    const msAgo = skew * days * 24 * 60 * 60 * 1000;
    return new Date(now - msAgo).toISOString();
}
