/** Public API of the `product` entity. */
export { getAllProducts, getCategories, getProducts } from './api/get-products';
export { deriveProduct, finalPriceOf } from './lib/derive';
export {
    LOW_STOCK_THRESHOLD,
    PRODUCT_SORT_FIELDS,
    type Product,
    type ProductDto,
    type ProductsPage,
    type ProductsQuery,
    type ProductSortField,
    type StockLevel,
} from './model/types';
export { StockBadge } from './ui/StockBadge';
