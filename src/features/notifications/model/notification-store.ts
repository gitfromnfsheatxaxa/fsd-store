'use client';

import { useEffect } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Declared as data so the settings panel can map over it instead of listing four rows by hand. */
export const NOTIFICATION_CHANNELS = ['lowStock', 'newOrders', 'newUsers', 'weeklyDigest'] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

interface NotificationState extends Record<NotificationChannel, boolean> {
    toggle: (channel: NotificationChannel) => void;
}

/**
 * Which events reach the moderator (TZ: «Настройки уведомлений»).
 *
 * A preference, not view state — the same reasoning as the column store: it describes the
 * person, not the page, so it belongs in local storage rather than the URL.
 *
 * `skipHydration` is the one place this store departs from that one. The column store is only
 * ever read inside a closed popover, which never server-renders; these switches are the visible
 * content of a server-rendered page. Left to its default, `persist` reads localStorage while
 * creating the store — so the first client render would already show the stored values and
 * contradict the HTML React is hydrating against. Deferring the read to `useNotificationHydration`
 * mirrors what the theme and locale stores do with `sync()`, for the same reason.
 */
export const useNotificationStore = create<NotificationState>()(
    persist(
        (set) => ({
            // Defaults are a position, not a coin toss: the two events that are *tasks* are on,
            // the digest is on because it costs one message a week, and registrations are off —
            // a few hundred a month that a moderator can do nothing about is how an inbox gets
            // muted wholesale, taking the two useful alerts with it.
            lowStock: true,
            newOrders: true,
            newUsers: false,
            weeklyDigest: true,

            toggle: (channel) => set((state) => ({ [channel]: !state[channel] })),
        }),
        {
            name: 'novastore-notifications',
            storage: createJSONStorage(() => localStorage),
            skipHydration: true,
        },
    ),
);

/** Reconciles the store with local storage after mount — see the note above on why it waits. */
export function useNotificationHydration(): void {
    useEffect(() => {
        void useNotificationStore.persist.rehydrate();
    }, []);
}
