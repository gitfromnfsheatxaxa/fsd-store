/**
 * A named quantity — one slice of a donut, one bar of a breakdown.
 *
 * The contract lives with the charts that consume it rather than with the aggregation that
 * produces it. A chart primitive cannot import from `features` (it sits two layers below), and
 * the alternative — the primitive reaching up for the producer's type — is what turns `shared`
 * from a leaf into a participant in a cycle: `shared/ui/charts` → `features/analytics` →
 * `entities/order` → `shared/lib`. Owning the shape here inverts that: whoever wants to be drawn
 * conforms to the drawing, and `shared` stays extractable on its own.
 */
export interface Slice {
    name: string;
    value: number;
}
