import { describe, expect, it } from 'vitest';
import { dateWithin, intBetween, pick, rngFrom, unitFrom, weightedPick } from './deterministic';

/**
 * These tests exist because determinism is a *load-bearing invariant*, not a nicety. If any of
 * them fail, the symptom in the app is not "a test is red" — it is charts that reshuffle on
 * every refresh, KPI cards that contradict the tables beneath them, and React hydration
 * mismatches. This file is the guard on the assumption every other layer is built on.
 */
describe('deterministic', () => {
    describe('the core invariant: same seed, same value', () => {
        it('returns an identical float for a repeated seed', () => {
            expect(unitFrom('order:42:status')).toBe(unitFrom('order:42:status'));
        });

        it('stays stable across many independent calls', () => {
            const values = Array.from({ length: 50 }, () => unitFrom('user:7:registered'));
            expect(new Set(values).size).toBe(1);
        });

        it('gives different seeds different values', () => {
            // Not a strict guarantee of the algorithm, but a collision across 500 sequential
            // ids would mean the hash is not mixing and every entity would share a status.
            const values = new Set(Array.from({ length: 500 }, (_, id) => unitFrom(`order:${id}:status`)));
            expect(values.size).toBeGreaterThan(495);
        });

        it('does not collide on seeds differing only in the last character', () => {
            expect(unitFrom('user:1:status')).not.toBe(unitFrom('user:2:status'));
        });
    });

    describe('unitFrom', () => {
        it('stays within [0, 1)', () => {
            for (let id = 0; id < 1000; id += 1) {
                const value = unitFrom(`seed:${id}`);
                expect(value).toBeGreaterThanOrEqual(0);
                expect(value).toBeLessThan(1);
            }
        });

        it('distributes roughly evenly across quartiles', () => {
            // Guards against the `sin(x) * 10000` class of fake-random, which clusters badly and
            // would make e.g. 80% of orders land in one status.
            const buckets = [0, 0, 0, 0];
            for (let id = 0; id < 4000; id += 1) {
                buckets[Math.floor(unitFrom(`dist:${id}`) * 4)] += 1;
            }
            for (const count of buckets) {
                expect(count).toBeGreaterThan(800);
                expect(count).toBeLessThan(1200);
            }
        });
    });

    describe('rngFrom', () => {
        it('advances the sequence on each call', () => {
            const next = rngFrom('seed');
            expect(next()).not.toBe(next());
        });

        it('replays the same sequence for the same seed', () => {
            const a = rngFrom('seed');
            const b = rngFrom('seed');
            expect([a(), a(), a()]).toEqual([b(), b(), b()]);
        });
    });

    describe('intBetween', () => {
        it('includes both bounds', () => {
            const seen = new Set<number>();
            for (let id = 0; id < 500; id += 1) seen.add(intBetween(`int:${id}`, 1, 5));
            expect([...seen].sort()).toEqual([1, 2, 3, 4, 5]);
        });

        it('never escapes the range', () => {
            for (let id = 0; id < 1000; id += 1) {
                const value = intBetween(`range:${id}`, 0, 24);
                expect(value).toBeGreaterThanOrEqual(0);
                expect(value).toBeLessThanOrEqual(24);
            }
        });

        it('handles a single-value range', () => {
            expect(intBetween('x', 7, 7)).toBe(7);
        });
    });

    describe('pick', () => {
        it('always returns a member of the list', () => {
            const items = ['a', 'b', 'c'] as const;
            for (let id = 0; id < 200; id += 1) {
                expect(items).toContain(pick(`pick:${id}`, items));
            }
        });

        it('throws on an empty list rather than returning undefined', () => {
            // Returning undefined here would surface as a blank status badge three layers away.
            expect(() => pick('seed', [])).toThrow(/empty list/);
        });
    });

    describe('weightedPick', () => {
        const weights = [
            ['delivered', 52],
            ['shipped', 18],
            ['processing', 14],
            ['pending', 10],
            ['cancelled', 6],
        ] as const;

        it('respects the weights within tolerance', () => {
            const counts = new Map<string, number>();
            const total = 20_000;
            for (let id = 0; id < total; id += 1) {
                const value = weightedPick(`w:${id}`, weights);
                counts.set(value, (counts.get(value) ?? 0) + 1);
            }

            for (const [value, weight] of weights) {
                const share = ((counts.get(value) ?? 0) / total) * 100;
                expect(share).toBeGreaterThan(weight - 2);
                expect(share).toBeLessThan(weight + 2);
            }
        });

        it('only ever returns a declared value', () => {
            const allowed = weights.map(([value]) => value);
            for (let id = 0; id < 500; id += 1) {
                expect(allowed).toContain(weightedPick(`w:${id}`, weights));
            }
        });

        it('is stable for a given seed', () => {
            expect(weightedPick('order:99:status', weights)).toBe(weightedPick('order:99:status', weights));
        });

        it('throws when the weights sum to zero', () => {
            expect(() => weightedPick('seed', [['a', 0]])).toThrow(/non-positive/);
        });
    });

    describe('dateWithin', () => {
        const now = Date.UTC(2026, 6, 16);

        it('stays inside the window', () => {
            for (let id = 0; id < 500; id += 1) {
                const time = new Date(dateWithin(`d:${id}`, now, 365)).getTime();
                expect(time).toBeGreaterThan(now - 365 * 86_400_000);
                expect(time).toBeLessThanOrEqual(now);
            }
        });

        it('is stable for a given seed', () => {
            expect(dateWithin('order:5:date', now, 365)).toBe(dateWithin('order:5:date', now, 365));
        });

        it('returns a parseable ISO string', () => {
            expect(Number.isNaN(Date.parse(dateWithin('x', now, 30)))).toBe(false);
        });

        it('biases toward the present when recencyBias > 1', () => {
            // This is what makes the revenue curve trend the way a growing store's does. Without
            // the bias the series is flat noise, and the "+12% vs last month" KPI is meaningless.
            const halfway = now - 182 * 86_400_000;
            const recent = Array.from({ length: 1000 }, (_, id) =>
                new Date(dateWithin(`b:${id}`, now, 365, 2)).getTime(),
            ).filter((time) => time > halfway).length;

            expect(recent).toBeGreaterThan(650);
        });

        it('is roughly uniform at recencyBias = 1', () => {
            const halfway = now - 182 * 86_400_000;
            const recent = Array.from({ length: 1000 }, (_, id) =>
                new Date(dateWithin(`u:${id}`, now, 365, 1)).getTime(),
            ).filter((time) => time > halfway).length;

            expect(recent).toBeGreaterThan(450);
            expect(recent).toBeLessThan(550);
        });
    });
});
