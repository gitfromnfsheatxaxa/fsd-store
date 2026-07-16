'use client';

import { Switch } from '@base-ui/react/switch';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { cn } from '@/lib/utils';
import {
    NOTIFICATION_CHANNELS,
    useNotificationHydration,
    useNotificationStore,
    type NotificationChannel,
} from '@/src/features/notifications';
import { Panel, PanelHeader } from '@/src/shared/ui/Panel';

/** Each channel's copy lives under one predictable pair of keys, so the rows are a map, not a list. */
const LABEL_KEY: Record<NotificationChannel, string> = {
    lowStock: 'notifyLowStock',
    newOrders: 'notifyNewOrders',
    newUsers: 'notifyNewUsers',
    weeklyDigest: 'notifyWeekly',
};

interface NotificationRowProps {
    label: string;
    hint: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

/**
 * One preference: a name, a consequence, a switch.
 *
 * The switch is a Base UI Switch rather than a styled checkbox — it is announced as a switch with
 * an on/off state, is operable by Space and Enter, and carries a hidden input so the browser's own
 * autofill and form tooling still see a control.
 *
 * `aria-labelledby`/`aria-describedby` are wired by hand instead of wrapping the row in a
 * `<label>`: the hint is a full sentence, and a reader who lands on the switch needs to hear what
 * turning it on will actually do, not just its title.
 */
function NotificationRow({ label, hint, checked, onChange }: NotificationRowProps) {
    const labelId = useId();
    const hintId = useId();

    return (
        <div className="flex items-start justify-between gap-4 px-4 py-3.5 md:px-5">
            <div className="min-w-0">
                <p id={labelId} className="text-sm font-medium text-[var(--color-text-primary)]">
                    {label}
                </p>
                <p id={hintId} className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    {hint}
                </p>
            </div>

            <Switch.Root
                checked={checked}
                onCheckedChange={onChange}
                aria-labelledby={labelId}
                aria-describedby={hintId}
                className={cn(
                    // 44×24 clears the WCAG 2.2 Target Size (2.5.8) 24px floor in both axes.
                    'relative flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5',
                    'transition-colors duration-200 ease-[var(--ease-editorial)]',
                    'outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]',
                    'focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-card)]',
                    // The ring, not the fill, is what makes this a component: `--color-border-strong`
                    // is a hairline token, and as a fill it sits at ~1.6:1 against the card — an
                    // off switch would be a smudge. The muted ink outline carries the 3:1 boundary
                    // (WCAG 1.4.11) while the fill stays the colour the system asks for.
                    'bg-[var(--color-border-strong)] ring-1 ring-inset ring-[var(--color-text-muted)]/70',
                    'data-[checked]:bg-[var(--color-primary)] data-[checked]:ring-[var(--color-primary)]',
                )}
            >
                <Switch.Thumb
                    className={cn(
                        'size-5 rounded-full bg-[var(--color-bg-card)] shadow-[var(--shadow-sm)]',
                        'ring-1 ring-[var(--color-text-muted)]/70',
                        'transition-transform duration-200 ease-[var(--ease-editorial)]',
                        // Position — not hue — is the state cue that survives greyscale.
                        'data-[checked]:translate-x-5',
                    )}
                />
            </Switch.Root>
        </div>
    );
}

export function NotificationsPanel() {
    const t = useTranslations('settings');
    // Subscribed whole rather than per-selector: this panel renders every field in the store, so
    // a selector per channel would buy nothing but four subscriptions.
    const prefs = useNotificationStore();

    useNotificationHydration();

    return (
        <Panel>
            <PanelHeader title={t('notifications')} description={t('notificationsHint')} />

            <div className="divide-y divide-[var(--color-border)]">
                {NOTIFICATION_CHANNELS.map((channel) => (
                    <NotificationRow
                        key={channel}
                        label={t(LABEL_KEY[channel])}
                        hint={t(`${LABEL_KEY[channel]}Hint`)}
                        checked={prefs[channel]}
                        onChange={() => prefs.toggle(channel)}
                    />
                ))}
            </div>
        </Panel>
    );
}
