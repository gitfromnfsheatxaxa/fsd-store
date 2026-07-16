import { useTranslations } from 'next-intl';
import { StatusDot, type StatusTone } from '@/src/shared/ui/StatusDot';
import type { StockLevel } from '../model/types';

const TONES: Record<StockLevel, StatusTone> = {
    out: 'critical',
    low: 'waiting',
    healthy: 'positive',
};

/**
 * Stock reads as a number *and* a band. The raw count is what a moderator acts on ("order 40
 * more"), the band is what they scan for — so the badge carries both rather than making them
 * hold the threshold in their head.
 *
 * The count goes through ICU rather than into a template string: Russian inflects the noun
 * across three forms (1 товар, 2 товара, 38 товаров), and concatenation can only ever pick one
 * of them. The empty band stays its own key — it is a band, not a count of zero, and phrasing it
 * as a plural case would tie the copy to `stock === 0` rather than to `stockLevel`.
 */
export function StockBadge({ stock, level }: { stock: number; level: StockLevel }) {
    const t = useTranslations('products');
    const label = level === 'out' ? t('stockOut') : t('stockCount', { count: stock });
    return <StatusDot tone={TONES[level]} label={label} />;
}
