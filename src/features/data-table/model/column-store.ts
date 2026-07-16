'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface ColumnState {
    /** Hidden column ids, keyed by table id. */
    hidden: Record<string, string[]>;
    toggle: (tableId: string, columnId: string) => void;
    reset: (tableId: string) => void;
}

/**
 * Which columns a moderator has hidden, per table.
 *
 * This is a genuine user preference, not view state: someone who hides `Phone` on the users
 * table means it, and having it reappear on every navigation would make the feature pointless.
 * So unlike search and filters — which live in the URL because they describe *this view* and
 * should be shareable — column choices are personal and belong in local storage.
 *
 * `persist` is appropriate here (unlike in the theme store, which the pre-paint script must
 * also read): nothing outside React ever needs this, so the middleware's envelope is private.
 * `skipHydration` is not needed — the store is only read inside client components that mount
 * after hydration.
 */
export const useColumnStore = create<ColumnState>()(
    persist(
        (set) => ({
            hidden: {},

            toggle: (tableId, columnId) =>
                set((state) => {
                    const current = state.hidden[tableId] ?? [];
                    const next = current.includes(columnId)
                        ? current.filter((id) => id !== columnId)
                        : [...current, columnId];
                    return { hidden: { ...state.hidden, [tableId]: next } };
                }),

            reset: (tableId) =>
                set((state) => ({ hidden: { ...state.hidden, [tableId]: [] } })),
        }),
        {
            name: 'novastore-columns',
            storage: createJSONStorage(() => localStorage),
        },
    ),
);
