'use client';

import { ChevronRight, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, type ReactNode } from 'react';
import { OrderStatusBadge, type Order } from '@/src/entities/order';
import { StockBadge, type Product } from '@/src/entities/product';
import { UserAvatar, type User } from '@/src/entities/user';
import { DASHBOARD_ROOT } from '@/src/shared/config/navigation';
import { formatCurrency, formatDate, formatNumber, formatPrice } from '@/src/shared/lib/format';
import { relativeTime } from '@/src/shared/lib/time';
import { HoverCard } from '@/src/shared/ui/HoverCard';
import { Panel, PanelHeader } from '@/src/shared/ui/Panel';
import { EmptyState, Skeleton, SkeletonRegion } from '@/src/shared/ui/states/QueryStates';
import { newestOrders, newestProducts, newestUsers } from '../lib/recent';

const ROW = [
    'flex w-full items-center gap-2.5 rounded-[var(--radius-xs)] px-2 py-1.5',
    'transition-colors duration-150 ease-[var(--ease-editorial)]',
    'hover:bg-[var(--color-bg-elevated)]',
].join(' ');

const ROW_TITLE = 'block truncate text-xs font-medium text-[var(--color-text-primary)]';
const ROW_META = 'block truncate text-[0.7rem] text-[var(--color-text-muted)]';
const POPUP_META = 'text-xs text-[var(--color-text-muted)]';

/**
 * Rows are built from `<span>`s, not `<div>`s: `HoverCard` renders its trigger as a `<span>`, and
 * a block element inside phrasing content is invalid markup. `flex` blockifies them anyway, so
 * the layout is identical and the document stays well-formed.
 */

function UserRow({ user, locale }: { user: User; locale: string }) {
    return (
        <li>
            <HoverCard
                side="top"
                align="start"
                trigger={
                    <span className={ROW}>
                        <UserAvatar name={user.fullName} src={user.image} size="sm" />
                        <span className="min-w-0 flex-1">
                            <span className={ROW_TITLE}>{user.fullName}</span>
                            <span className={ROW_META}>{user.address.country}</span>
                        </span>
                        <span className="tabular shrink-0 text-[0.7rem] text-[var(--color-text-muted)]">
                            {relativeTime(user.registeredAt, locale)}
                        </span>
                    </span>
                }
            >
                <div className="space-y-1.5">
                    <p className="heading-primary text-sm text-[var(--color-text-primary)]">
                        {user.fullName}
                    </p>
                    <p className={POPUP_META}>{user.email}</p>
                    <p className={POPUP_META}>
                        {user.company.title} · {user.company.name}
                    </p>
                    <p className={POPUP_META}>
                        {user.address.city}, {user.address.country}
                    </p>
                </div>
            </HoverCard>
        </li>
    );
}

function ProductRow({ product, locale }: { product: Product; locale: string }) {
    const t = useTranslations('products');

    return (
        <li>
            <HoverCard
                side="top"
                align="start"
                trigger={
                    <span className={ROW}>
                        <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-[var(--radius-xs)] bg-[var(--color-bg-elevated)] ring-1 ring-[var(--color-border)]">
                            {/* `unoptimized`: dummyjson's CDN is the fixture, and routing 600
                                thumbnails through the Next image optimiser buys nothing on assets
                                that are already small and immutable. */}
                            <Image
                                src={product.thumbnail}
                                alt=""
                                width={28}
                                height={28}
                                unoptimized
                                className="size-full object-contain"
                            />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className={ROW_TITLE}>{product.title}</span>
                            <span className={`${ROW_META} capitalize`}>
                                {product.category.replace(/-/g, ' ')}
                            </span>
                        </span>
                        <span className="tabular shrink-0 text-[0.7rem] text-[var(--color-text-muted)]">
                            {relativeTime(product.addedAt, locale)}
                        </span>
                    </span>
                }
            >
                <div className="space-y-2">
                    <p className="heading-primary text-sm text-[var(--color-text-primary)]">
                        {product.title}
                    </p>
                    <p className={`${POPUP_META} flex items-center gap-2`}>
                        {/* `finalPrice`, not `price` — the row is a catalogue snapshot, and the
                            number a moderator checks against is what the customer is charged. */}
                        <span className="tabular font-medium text-[var(--color-text-primary)]">
                            {formatPrice(product.finalPrice)}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                            <Star aria-hidden className="size-3 text-[var(--color-accent)]" />
                            <span className="tabular">{product.rating.toFixed(2)}</span>
                            <span className="sr-only">{t('rating')}</span>
                        </span>
                    </p>
                    <StockBadge stock={product.stock} level={product.stockLevel} />
                </div>
            </HoverCard>
        </li>
    );
}

function OrderRow({ order, locale }: { order: Order; locale: string }) {
    const t = useTranslations('orders');

    return (
        <li>
            <HoverCard
                side="top"
                align="start"
                trigger={
                    <span className={ROW}>
                        <UserAvatar name={order.customerName} src={order.customerImage} size="sm" />
                        <span className="min-w-0 flex-1">
                            <span className={ROW_TITLE}>{order.customerName}</span>
                            <span className="mt-0.5 flex items-center gap-1.5">
                                {/* `OrderStatusBadge` takes no className, so the wrapper carries
                                    the shrink guard: left to flex defaults the pill shrinks at
                                    320px and wraps its own label onto a second line. The
                                    timestamp is the one that gives way. */}
                                <span className="flex shrink-0">
                                    <OrderStatusBadge status={order.status} />
                                </span>
                                <span className="tabular truncate text-[0.7rem] text-[var(--color-text-muted)]">
                                    {relativeTime(order.createdAt, locale)}
                                </span>
                            </span>
                        </span>
                        <span className="tabular shrink-0 text-xs font-medium text-[var(--color-text-primary)]">
                            {formatCurrency(order.revenue)}
                        </span>
                    </span>
                }
            >
                {/* The popup carries only what the row could not fit — the revenue and the
                    status are already on the row, and repeating them would waste the one
                    affordance a moderator has for detail. */}
                <div className="space-y-1.5">
                    <p className="heading-primary text-sm text-[var(--color-text-primary)]">
                        <span className="tabular">#{order.id}</span> · {order.customerName}
                    </p>
                    <p className={POPUP_META}>
                        {t('items')}: <span className="tabular">{formatNumber(order.totalProducts)}</span>
                    </p>
                    <p className={POPUP_META}>
                        {t('quantity')}: <span className="tabular">{formatNumber(order.totalQuantity)}</span>
                    </p>
                    <p className={POPUP_META}>
                        {t('placed')}: {formatDate(order.createdAt)}
                    </p>
                </div>
            </HoverCard>
        </li>
    );
}

function ActivityColumn({ title, href, children }: { title: string; href: string; children: ReactNode }) {
    const t = useTranslations('dashboard');

    return (
        <div className="min-w-0 bg-[var(--color-bg-card)] p-3.5 md:p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
                {/* h3: the panel's own PanelHeader emits the h2, which sits under the topbar's h1. */}
                <h3 className="eyebrow text-[0.6rem]">{title}</h3>
                <Link
                    href={href}
                    // Three links reading "View all" are indistinguishable in a screen reader's
                    // link list; the accessible name names the destination, the visible one stays short.
                    aria-label={`${t('viewAll')} — ${title}`}
                    className="inline-flex shrink-0 items-center gap-0.5 rounded-[var(--radius-xs)] px-1 py-0.5 text-[0.7rem] text-[var(--color-text-muted)] transition-colors duration-150 hover:text-[var(--color-accent-dark)] focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:outline-none"
                >
                    {t('viewAll')}
                    <ChevronRight aria-hidden className="size-3" />
                </Link>
            </div>
            <ul role="list" className="space-y-0.5">
                {children}
            </ul>
        </div>
    );
}

interface RecentActivityProps {
    users: User[];
    products: Product[];
    orders: Order[];
}

/**
 * The three feeds the TZ asks for, side by side.
 *
 * One panel rather than three: they answer a single question — "what changed since I last
 * looked?" — and three separate cards would make the reader's eye re-establish context twice.
 * The columns are divided by hairlines (`gap-px` over a border-coloured ground) rather than by
 * cards, which keeps the section reading as one ledger.
 */
export function RecentActivity({ users, products, orders }: RecentActivityProps) {
    const t = useTranslations('dashboard');
    const tc = useTranslations('common');
    // Only `relativeTime` takes the active locale: it is the one formatter here that emits
    // *words* ("3 days ago" / "3 дня назад"), and words must follow the UI language. The numeric
    // formatters stay on the house default so these figures read identically to the KPI cards.
    const locale = useLocale();

    const feed = useMemo(
        () => ({
            users: newestUsers(users),
            products: newestProducts(products),
            orders: newestOrders(orders),
        }),
        [users, products, orders],
    );

    const isEmpty = !feed.users.length && !feed.products.length && !feed.orders.length;

    return (
        <Panel className="overflow-hidden">
            <PanelHeader title={t('recentActivity')} />

            {isEmpty ? (
                <EmptyState title={tc('noResults')} description={t('activityEmpty')} />
            ) : (
                <div className="grid gap-px bg-[var(--color-border)] md:grid-cols-3">
                    {/* Hrefs come from the nav config rather than string literals: the panel is
                        namespaced under /dashboard (the storefront owns /orders), and a literal
                        here would silently point a moderator at the customer-facing page. */}
                    <ActivityColumn title={t('recentUsers')} href={`${DASHBOARD_ROOT}/users`}>
                        {feed.users.map((user) => (
                            <UserRow key={user.id} user={user} locale={locale} />
                        ))}
                    </ActivityColumn>

                    <ActivityColumn title={t('recentProducts')} href={`${DASHBOARD_ROOT}/products`}>
                        {feed.products.map((product) => (
                            <ProductRow key={product.id} product={product} locale={locale} />
                        ))}
                    </ActivityColumn>

                    <ActivityColumn title={t('recentOrders')} href={`${DASHBOARD_ROOT}/orders`}>
                        {feed.orders.map((order) => (
                            <OrderRow key={order.id} order={order} locale={locale} />
                        ))}
                    </ActivityColumn>
                </div>
            )}
        </Panel>
    );
}

export function RecentActivitySkeleton() {
    const t = useTranslations('dashboard');

    return (
        <SkeletonRegion label={t('recentActivity')}>
            <Panel className="overflow-hidden">
                <PanelHeader title={t('recentActivity')} />
                <div className="grid gap-px bg-[var(--color-border)] md:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, column) => (
                        <div key={column} className="bg-[var(--color-bg-card)] p-3.5 md:p-4">
                            <Skeleton className="mb-3 h-2 w-20" />
                            <div className="space-y-2.5">
                                {Array.from({ length: 5 }).map((_, row) => (
                                    <div key={row} className="flex items-center gap-2.5">
                                        <Skeleton className="size-7 shrink-0 rounded-full" />
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <Skeleton className="h-2.5 w-3/4" />
                                            <Skeleton className="h-2 w-1/2" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </Panel>
        </SkeletonRegion>
    );
}
