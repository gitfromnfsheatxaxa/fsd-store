import { describe, expect, it } from 'vitest';
import type { ColumnDef } from '../model/types';
import { toCsv } from './export-csv';

/**
 * CSV escaping is the kind of thing that looks done until real data hits it. dummyjson company
 * names contain commas (`Dooley, Kozey and Cronin`) — unescaped, that shifts every later column
 * one cell to the right, and the export is silently, plausibly wrong. Nobody notices until
 * someone acts on the shifted number.
 */
interface Row {
    name: string;
    company: string;
    total: number;
}

const columns: ColumnDef<Row>[] = [
    { id: 'name', header: 'Name', cell: (row) => row.name, csv: (row) => row.name },
    { id: 'company', header: 'Company', cell: (row) => row.company, csv: (row) => row.company },
    { id: 'total', header: 'Total', cell: (row) => row.total, csv: (row) => row.total },
];

describe('toCsv', () => {
    it('writes a header row from the column headers', () => {
        expect(toCsv([], columns).split('\r\n')[0]).toBe('Name,Company,Total');
    });

    it('uses CRLF line endings per RFC 4180', () => {
        const csv = toCsv([{ name: 'Ada', company: 'Analytical', total: 1 }], columns);
        expect(csv).toBe('Name,Company,Total\r\nAda,Analytical,1');
    });

    it('quotes fields containing a comma', () => {
        const csv = toCsv([{ name: 'Ada', company: 'Dooley, Kozey and Cronin', total: 1 }], columns);
        expect(csv).toContain('"Dooley, Kozey and Cronin"');
    });

    it('doubles embedded quotes and wraps the field', () => {
        const csv = toCsv([{ name: 'Ada "Countess" L', company: 'X', total: 1 }], columns);
        expect(csv).toContain('"Ada ""Countess"" L"');
    });

    it('quotes fields containing newlines', () => {
        const csv = toCsv([{ name: 'Line1\nLine2', company: 'X', total: 1 }], columns);
        expect(csv).toContain('"Line1\nLine2"');
    });

    it('leaves ordinary fields unquoted', () => {
        expect(toCsv([{ name: 'Ada', company: 'X', total: 42 }], columns)).toContain('Ada,X,42');
    });

    it('skips columns with no csv accessor', () => {
        // An actions column renders a button; exporting it would emit "[object Object]".
        const withActions: ColumnDef<Row>[] = [
            ...columns,
            { id: 'actions', header: 'Actions', cell: () => null },
        ];

        const csv = toCsv([{ name: 'Ada', company: 'X', total: 1 }], withActions);
        expect(csv.split('\r\n')[0]).toBe('Name,Company,Total');
    });

    it('emits a header-only document for no rows', () => {
        expect(toCsv([], columns)).toBe('Name,Company,Total');
    });
});
