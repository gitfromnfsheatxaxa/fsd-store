'use client';

import dynamic from 'next/dynamic';
import { Panel, PanelHeader } from '@/src/shared/ui/Panel';
import { EmptyState, Skeleton } from '@/src/shared/ui/states/QueryStates';
import type { Slice } from './types';

const SharePie = dynamic(() => import('./SharePie').then((module) => module.SharePie), {
    ssr: false,
    loading: () => <Skeleton className="h-[260px] w-full" />,
});

interface SharePanelProps {
    title: string;
    eyebrow?: string;
    data: Slice[];
    centerLabel?: string;
    emptyMessage: string;
    /**
     * Injected like every other string here rather than read from a namespace: a primitive that
     * knows the word "analytics" is only reusable by analytics, and the second caller would have
     * to either accept that vocabulary or fork the panel.
     */
    emptyHint: string;
}

/** A composition breakdown — the panel's only pie, per the agreed chart vocabulary. */
export function SharePanel({
    title,
    eyebrow,
    data,
    centerLabel,
    emptyMessage,
    emptyHint,
}: SharePanelProps) {
    return (
        <Panel className="@container/panel">
            <PanelHeader title={title} eyebrow={eyebrow} />
            <div className="p-4 md:p-5">
                {data.length === 0 ? (
                    <EmptyState title={emptyMessage} description={emptyHint} />
                ) : (
                    <SharePie data={data} centerLabel={centerLabel} />
                )}
            </div>
        </Panel>
    );
}
