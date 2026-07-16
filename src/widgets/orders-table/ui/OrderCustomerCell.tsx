'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { OrderStatusBadge, type Order } from '@/src/entities/order';
import { UserAvatar } from '@/src/entities/user';
import { formatCurrency, formatDate, formatNumber, formatPrice } from '@/src/shared/lib/format';
import { HoverCard } from '@/src/shared/ui/HoverCard';

/**
 * «Покупателя» — who placed this, and the whole order behind them.
 *
 * The columns each answer one question; this modal answers "what is this order?" in one place,
 * so a moderator triaging a support ticket does not have to read six columns and hold them in
 * their head. Everything in it is already on the row — it is a gathering, not new data — which
 * is what makes it safe for the modal to be hover-driven.
 */
export function OrderCustomerCell({ order }: { order: Order }) {
    const t = useTranslations('orders');

    return (
        <HoverCard
            side="top"
            align="start"
            trigger={
                <span className="flex min-w-0 items-center gap-2">
                    <UserAvatar name={order.customerName} src={order.customerImage} size="sm" />
                    <span className="truncate">{order.customerName}</span>
                </span>
            }
        >
            <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                    <UserAvatar name={order.customerName} src={order.customerImage} size="md" />
                    <div className="min-w-0">
                        <p className="heading-primary truncate text-sm text-[var(--color-text-primary)]">
                            {order.customerName}
                        </p>
                        <p className="tabular text-[0.7rem] text-[var(--color-text-muted)]">
                            {t('orderRef')} #{order.id}
                        </p>
                    </div>
                </div>

                <dl className="space-y-1.5 border-t border-[var(--color-border)] pt-2.5">
                    <Row label={t('status')}>
                        <OrderStatusBadge status={order.status} />
                    </Row>
                    <Row label={t('placed')}>
                        <span className="tabular">{formatDate(order.createdAt)}</span>
                    </Row>
                    <Row label={t('items')}>
                        <span className="tabular">{formatNumber(order.totalProducts)}</span>
                    </Row>
                    <Row label={t('quantity')}>
                        <span className="tabular">{formatNumber(order.totalQuantity)}</span>
                    </Row>
                    <Row label={t('total')}>
                        {order.status === 'cancelled' ? (
                            <span className="flex items-center gap-1.5">
                                <s className="tabular text-[var(--color-text-muted)]">
                                    {formatPrice(order.discountedTotal)}
                                </s>
                                <span className="tabular font-medium">{formatCurrency(order.revenue)}</span>
                            </span>
                        ) : (
                            <span className="tabular font-medium">{formatPrice(order.revenue)}</span>
                        )}
                    </Row>
                </dl>

                {order.status === 'cancelled' && (
                    <p className="text-[0.7rem] leading-relaxed text-[var(--tone-critical-ink)]">
                        {t('cancelledNote')}
                    </p>
                )}
            </div>
        </HoverCard>
    );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <dt className="eyebrow text-[0.55rem]">{label}</dt>
            <dd className="text-xs text-[var(--color-text-primary)]">{children}</dd>
        </div>
    );
}
