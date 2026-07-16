import { DashboardOverview } from '@/src/widgets/dashboard-overview';

/**
 * The dashboard index.
 *
 * Thin by contract (ARCHITECTURE.md): the FSD pages layer collapses into `app/`, so this file
 * composes a widget and owns no data, state or business logic. It stays a Server Component —
 * `DashboardOverview` opens the client boundary itself, and nothing here needs to cross it.
 *
 * No `metadata` export: the layout's title default ("Dashboard") already names this route, and
 * restating it here would be two places to change one word.
 */
export default function DashboardPage() {
    return <DashboardOverview />;
}
