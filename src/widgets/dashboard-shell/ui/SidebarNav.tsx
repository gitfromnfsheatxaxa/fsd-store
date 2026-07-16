'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { NAV_GROUPS } from '@/src/shared/config/navigation';

/**
 * The navigation list, shared by the desktop rail and the mobile drawer — one definition, so
 * the two can never drift apart.
 */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
    const pathname = usePathname();
    const t = useTranslations('nav');

    return (
        <nav aria-label="Dashboard sections" className="flex flex-col gap-6">
            {NAV_GROUPS.map((group) => (
                <div key={group.key}>
                    <p className="eyebrow px-3 pb-2 text-[0.6rem]">{t(group.key)}</p>

                    <ul role="list" className="space-y-0.5">
                        {group.items.map((item) => {
                            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                            const Icon = item.icon;

                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        onClick={onNavigate}
                                        // `aria-current` is the real signal: the brass bar and
                                        // weight change are visual echoes of it, not the source.
                                        aria-current={active ? 'page' : undefined}
                                        className={cn(
                                            'group relative flex items-center gap-2.5 rounded-[var(--radius-sm)]',
                                            'px-3 py-2 text-sm transition-colors duration-150',
                                            'outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]',
                                            'focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-elevated)]',
                                            active
                                                ? 'bg-[var(--color-bg-card)] font-medium text-[var(--color-primary)] shadow-[var(--shadow-xs)]'
                                                : 'text-[var(--color-text-muted)] hover:bg-[var(--color-bg-card)]/60 hover:text-[var(--color-text-primary)]',
                                        )}
                                    >
                                        {/* The active marker: a brass rule in the gutter. */}
                                        <span
                                            aria-hidden
                                            className={cn(
                                                'absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r-full',
                                                'bg-[var(--color-accent)] transition-transform duration-200',
                                                'ease-[var(--ease-editorial)]',
                                                active ? 'scale-y-100' : 'scale-y-0',
                                            )}
                                        />
                                        <Icon
                                            aria-hidden
                                            className={cn(
                                                'size-4 shrink-0 transition-colors',
                                                active
                                                    ? 'text-[var(--color-accent)]'
                                                    : 'text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)]',
                                            )}
                                        />
                                        {t(item.key)}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );
}
