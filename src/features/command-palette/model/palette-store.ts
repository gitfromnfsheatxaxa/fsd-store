'use client';

import { create } from 'zustand';

interface PaletteState {
    isOpen: boolean;
    query: string;
    /** Index of the highlighted result — what Enter will run. */
    activeIndex: number;
    setQuery: (query: string) => void;
    setActiveIndex: (index: number) => void;
    open: () => void;
    close: () => void;
    toggle: () => void;
}

/**
 * The palette's open state lives in a store rather than in the layout's `useState` because its
 * triggers are scattered — the topbar's search affordance, the mobile icon, and a global
 * keydown listener. Threading a setter to each would mean prop-drilling through the shell for
 * one boolean.
 *
 * The query and the highlight live here too, next to the boolean that resets them. The two
 * invariants — opening starts from a blank query, and typing returns the highlight to the top —
 * are then enforced by the transitions themselves. Held in the component instead, each one costs
 * an effect that watches state it already owns and writes more state back, which is both a
 * needless extra render and the thing `react-hooks/set-state-in-effect` exists to catch.
 */
export const useCommandPaletteStore = create<PaletteState>((set) => ({
    isOpen: false,
    query: '',
    activeIndex: 0,
    // The highlight rides along: a stale one after filtering would run whatever command happened
    // to land at that index — Enter on "delete" when the user meant the row they were looking at.
    setQuery: (query) => set({ query, activeIndex: 0 }),
    setActiveIndex: (activeIndex) => set({ activeIndex }),
    // Every visit is a fresh question; a filter left over from the last one would silently hide
    // most of the commands behind a query the user never typed.
    open: () => set({ isOpen: true, query: '', activeIndex: 0 }),
    close: () => set({ isOpen: false }),
    toggle: () =>
        set((state) => (state.isOpen ? { isOpen: false } : { isOpen: true, query: '', activeIndex: 0 })),
}));
