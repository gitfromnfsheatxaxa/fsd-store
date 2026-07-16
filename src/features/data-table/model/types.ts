import type { ReactNode } from 'react';

/**
 * A column definition.
 *
 * Columns are data, not JSX. Declaring them as objects is what makes column visibility, CSV
 * export and sorting generic: the toolbar can list the columns, the exporter can read them, and
 * the header can sort them, all without knowing what a User or an Order is. Hand-written
 * `<th>`/`<td>` markup would force each of those features to be rebuilt per table.
 */
export interface ColumnDef<T> {
    id: string;
    header: string;
    /** How the cell renders. */
    cell: (row: T) => ReactNode;
    /** The API field to sort by. Omit for columns the server cannot sort. */
    sortField?: string;
    align?: 'start' | 'end';
    /** A CSS grid track size, e.g. `minmax(12rem, 1.5fr)`. */
    width?: string;
    /**
     * The cell's value as text, for CSV. Separate from `cell` because export needs the *value*
     * (`delivered`) not the rendering (a badge component) — a CSV built by scraping rendered
     * output is how you end up exporting "[object Object]".
     */
    csv?: (row: T) => string | number;
    /** Identity columns a user must not be able to hide. */
    locked?: boolean;
    /** Hidden by default; opt in through the column menu. */
    hiddenByDefault?: boolean;
}

export type SortOrder = 'asc' | 'desc';
