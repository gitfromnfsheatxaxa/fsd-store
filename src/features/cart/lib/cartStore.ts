import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
    id: string;
    productId: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
}

interface CartStore {
    items: CartItem[];
    addItem: (item: Omit<CartItem, 'quantity'>) => void;
    removeItem: (itemId: string) => void;
    updateQuantity: (itemId: string, quantity: number) => void;
    incrementQuantity: (itemId: string) => void;
    decrementQuantity: (itemId: string) => void;
    clearCart: () => void;
    getTotalItems: () => number;
    getSubtotal: () => number;
}

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],

            addItem: (item) =>
                set((state) => {
                    const existingItem = state.items.find(
                        (i) => i.productId === item.productId
                    );

                    if (existingItem) {
                        return {
                            items: state.items.map((i) =>
                                i.productId === item.productId
                                    ? { ...i, quantity: i.quantity + 1 }
                                    : i
                            ),
                        };
                    }

                    return {
                        items: [...state.items, { ...item, quantity: 1 }],
                    };
                }),

            removeItem: (itemId) =>
                set((state) => ({
                    items: state.items.filter((i) => i.id !== itemId),
                })),

            updateQuantity: (itemId, quantity) =>
                set((state) => ({
                    items: state.items.map((i) =>
                        i.id === itemId ? { ...i, quantity: Math.max(0, quantity) } : i
                    ).filter((i) => i.quantity > 0),
                })),

            incrementQuantity: (itemId) =>
                set((state) => ({
                    items: state.items.map((i) =>
                        i.id === itemId ? { ...i, quantity: i.quantity + 1 } : i
                    ),
                })),

            decrementQuantity: (itemId) =>
                set((state) => ({
                    items: state.items
                        .map((i) =>
                            i.id === itemId ? { ...i, quantity: Math.max(0, i.quantity - 1) } : i
                        )
                        .filter((i) => i.quantity > 0),
                })),

            clearCart: () => set({ items: [] }),

            getTotalItems: () => {
                return get().items.reduce((total, item) => total + item.quantity, 0);
            },

            getSubtotal: () => {
                return get().items.reduce(
                    (total, item) => total + item.price * item.quantity,
                    0
                );
            },
        }),
        {
            name: 'cart-storage',
        }
    )
);