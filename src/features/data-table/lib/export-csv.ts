import type { ColumnDef } from '../model/types';

/**
 * Escape one CSV field per RFC 4180.
 *
 * This is the whole reason `toCsv` exists rather than `rows.map(r => r.join(','))`. Real data
 * here contains commas (`Dooley, Kozey and Cronin`) and quotes, and either one silently shifts
 * every subsequent column in the spreadsheet — a corruption nobody notices until someone acts
 * on the wrong number.
 */
function escapeField(value: string | number): string {
    const text = String(value ?? '');
    if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
    return text;
}

/** Renders the visible columns of `rows` as an RFC 4180 CSV string. */
export function toCsv<T>(rows: T[], columns: ColumnDef<T>[]): string {
    const exportable = columns.filter((column) => column.csv);

    const header = exportable.map((column) => escapeField(column.header)).join(',');
    const body = rows.map((row) =>
        exportable.map((column) => escapeField(column.csv!(row))).join(','),
    );

    return [header, ...body].join('\r\n');
}

/**
 * Trigger a client-side download.
 *
 * The BOM is not decoration: without it Excel reads a UTF-8 CSV as ANSI, and every Cyrillic
 * name in a Russian-locale export turns to mojibake. It is the single most common bug in
 * "export to CSV" features.
 */
export function downloadCsv(filename: string, csv: string): void {
    const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();

    // Without this the Blob is pinned in memory for the life of the document.
    URL.revokeObjectURL(url);
}
