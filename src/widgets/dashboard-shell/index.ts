/**
 * Public API of the `dashboard-shell` widget.
 *
 * The rail and the topbar ship as one slice because they are one thing wearing two breakpoints:
 * both render `NAV_GROUPS`, and the drawer inside the topbar *is* the rail below `lg`. Split
 * across two slices they could only share `SidebarNav` by reaching into each other's internals.
 */
export { DashboardSidebar } from './ui/DashboardSidebar';
export { DashboardTopbar } from './ui/DashboardTopbar';
