import { useTranslations } from 'next-intl';
import { StatusDot, type StatusTone } from '@/src/shared/ui/StatusDot';
import type { OrderStatus } from '../model/types';

const TONES: Record<OrderStatus, StatusTone> = {
    delivered: 'positive',
    shipped: 'progress',
    processing: 'progress',
    pending: 'waiting',
    cancelled: 'critical',
};

/**
 * The badge draws from the same `orders.status*` keys as the status filter above the table.
 * Filtering to «Отменён» and reading "Cancelled" back out of every row reads as two different
 * fields disagreeing; one key set is what keeps the control and the column naming one thing.
 */
const LABEL_KEYS: Record<OrderStatus, string> = {
    delivered: 'statusDelivered',
    shipped: 'statusShipped',
    processing: 'statusProcessing',
    pending: 'statusPending',
    cancelled: 'statusCancelled',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
    const t = useTranslations('orders');
    return <StatusDot tone={TONES[status]} label={t(LABEL_KEYS[status])} />;
}
