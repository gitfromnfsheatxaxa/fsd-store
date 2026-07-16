import { z } from 'zod';

export const cartProductSchema = z.object({
    id: z.number(),
    title: z.string(),
    price: z.number(),
    quantity: z.number(),
    total: z.number(),
    discountedTotal: z.number(),
    thumbnail: z.string(),
});

export type OrderLine = z.infer<typeof cartProductSchema>;

export const cartDtoSchema = z.object({
    id: z.number(),
    products: z.array(cartProductSchema),
    total: z.number(),
    discountedTotal: z.number(),
    userId: z.number(),
    totalProducts: z.number(),
    totalQuantity: z.number(),
});

export type CartDto = z.infer<typeof cartDtoSchema>;

export const cartsResponseSchema = z.object({
    carts: z.array(cartDtoSchema),
    total: z.number(),
    skip: z.number(),
    limit: z.number(),
});

export const ORDER_STATUSES = ['delivered', 'shipped', 'processing', 'pending', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_SORT_FIELDS = ['createdAt', 'revenue', 'totalQuantity', 'customerName'] as const;
export type OrderSortField = (typeof ORDER_SORT_FIELDS)[number];

/**
 * A cart, promoted into an order: given a status, a date, and a resolved customer.
 *
 * `revenue` is `discountedTotal` — what the store actually collected. Billing the list `total`
 * would overstate revenue by roughly the average discount across every chart on the panel.
 */
export interface Order extends CartDto {
    status: OrderStatus;
    createdAt: string;
    revenue: number;
    customerName: string;
    customerImage: string | null;
}

export interface OrdersQuery {
    page: number;
    perPage: number;
    search: string;
    status: OrderStatus | 'all';
    sortBy: OrderSortField;
    order: 'asc' | 'desc';
}

export interface OrdersPage {
    orders: Order[];
    total: number;
}
