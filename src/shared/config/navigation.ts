import { BarChart3, LayoutDashboard, Package, ShoppingCart, Settings, Users } from 'lucide-react';

export interface NavItem {
    /** Key into the `nav` message namespace. */
    key: string;
    href: string;
    icon: typeof LayoutDashboard;
}

export interface NavGroup {
    key: string;
    items: NavItem[];
}

/**
 * Every admin route lives under `/dashboard`.
 *
 * Not cosmetic namespacing — the storefront already owns `/orders` (a customer's own order
 * history), and a second page resolving to that path is a hard Next.js build failure, not a
 * runtime surprise. `/dashboard/orders` also just reads better: the URL says which of the two
 * apps you are in.
 */
export const DASHBOARD_ROOT = '/dashboard';

/**
 * The panel's navigation, grouped by what a moderator is *doing* rather than by entity.
 *
 * Six flat links would make the reader re-scan the whole list every time. Three small groups —
 * look at the numbers, act on the records, change the panel — mean the eye lands in the right
 * third immediately. Grouping is also what keeps this list honest as it grows.
 *
 * Declared once here, consumed by the sidebar, the mobile drawer, and the command palette, so a
 * new section cannot appear in one and be missing from the others.
 */
export const NAV_GROUPS: NavGroup[] = [
    {
        key: 'sectionOverview',
        items: [
            { key: 'dashboard', href: DASHBOARD_ROOT, icon: LayoutDashboard },
            { key: 'analytics', href: `${DASHBOARD_ROOT}/analytics`, icon: BarChart3 },
        ],
    },
    {
        key: 'sectionManage',
        items: [
            { key: 'users', href: `${DASHBOARD_ROOT}/users`, icon: Users },
            { key: 'products', href: `${DASHBOARD_ROOT}/products`, icon: Package },
            { key: 'orders', href: `${DASHBOARD_ROOT}/orders`, icon: ShoppingCart },
        ],
    },
    {
        key: 'sectionSystem',
        items: [{ key: 'settings', href: `${DASHBOARD_ROOT}/settings`, icon: Settings }],
    },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);
