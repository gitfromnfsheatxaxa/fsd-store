'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Panel, PanelHeader } from '@/src/shared/ui/Panel';
import { Skeleton } from '@/src/shared/ui/states/QueryStates';
import { ChartModeToggle } from './ChartModeToggle';
import type { TrendDatum, TrendMode } from './TrendChart';
import type { ValueKind } from './ChartTooltip';

/**
 * Recharts is ~100KB gzipped — it must not sit in the shell's bundle, or every page pays for
 * it, including Settings, which draws nothing.
 *
 * `ssr: false` because Recharts measures the DOM to size itself; server-rendering it emits a
 * 0×0 chart that jumps on hydration. Next 16 requires `ssr: false` to live in a Client
 * Component, which is what this file is. The skeleton holds the exact chart height, so the swap
 * costs no layout shift.
 */
const TrendChart = dynamic(() => import('./TrendChart').then((module) => module.TrendChart), {
    ssr: false,
    loading: () => <Skeleton className="h-[260px] w-full" />,
});

interface TrendPanelProps {
    title: string;
    eyebrow?: string;
    data: TrendDatum[];
    seriesName: string;
    kind?: ValueKind;
    color?: string;
    defaultMode?: TrendMode;
    /** Unique per panel — keeps the line-mode gradient `<defs>` ids from colliding. */
    id: string;
}

/**
 * A time series with its bar/line toggle.
 *
 * The toggle's state is local rather than global: two trend panels on the Analytics page answer
 * different questions, and forcing them to share a mode would mean changing one to read the
 * other.
 */
export function TrendPanel({
    title,
    eyebrow,
    data,
    seriesName,
    kind = 'count',
    color,
    defaultMode = 'bar',
    id,
}: TrendPanelProps) {
    const [mode, setMode] = useState<TrendMode>(defaultMode);

    return (
        <Panel className="@container/panel">
            <PanelHeader
                title={title}
                eyebrow={eyebrow}
                action={<ChartModeToggle mode={mode} onChange={setMode} />}
            />
            <div className="p-4 md:p-5">
                <TrendChart
                    id={id}
                    data={data}
                    name={seriesName}
                    mode={mode}
                    kind={kind}
                    color={color}
                />
            </div>
        </Panel>
    );
}
