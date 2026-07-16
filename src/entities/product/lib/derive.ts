import { dateWithin } from '@/src/shared/lib/deterministic';
import { ANALYTICS_WINDOW_DAYS, REFERENCE_EPOCH } from '@/src/shared/lib/time';
import {
    LOW_STOCK_THRESHOLD,
    type Product,
    type ProductDto,
    type StockLevel,
} from '../model/types';

function stockLevelOf(stock: number): StockLevel {
    if (stock === 0) return 'out';
    if (stock <= LOW_STOCK_THRESHOLD) return 'low';
    return 'healthy';
}

/** `discountPercentage` off the list price, to the cent. */
export function finalPriceOf(price: number, discountPercentage: number): number {
    return Math.round(price * (1 - discountPercentage / 100) * 100) / 100;
}

/**
 * Unlike users and orders, most of a product is real: price, discount, rating and stock all
 * come from the API. Only the listing date is derived — every product upstream reports the
 * same `meta.createdAt` (`2025-04-30T09:41:02.053Z`), which is useless as a time axis, so the
 * dashboard's "recently added" feed would otherwise have nothing to order by.
 */
export function deriveProduct(dto: ProductDto): Product {
    return {
        ...dto,
        finalPrice: finalPriceOf(dto.price, dto.discountPercentage),
        stockLevel: stockLevelOf(dto.stock),
        addedAt: dateWithin(`product:${dto.id}:added`, REFERENCE_EPOCH, ANALYTICS_WINDOW_DAYS, 1.4),
    };
}
