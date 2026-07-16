import type { Metadata } from 'next';
import { SettingsBoard } from '@/src/widgets/settings-board';

// Static English, unlike everything the page renders: metadata is resolved on the server, and the
// locale is client state by design (see `locale-store`). The panel is `noindex` anyway — this
// title is for the reader's tab strip, not a crawler.
export const metadata: Metadata = { title: 'Settings' };

export default function SettingsPage() {
    return <SettingsBoard />;
}
