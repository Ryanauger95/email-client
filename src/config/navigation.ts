/**
 * Navigation Configuration
 *
 * Sidebar navigation items used by the dashboard layout.
 * Each item maps to a route with an icon and optional badge.
 */

import {
  Inbox,
  CheckSquare,
  Eye,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";

// TODO: Make badge counts dynamic (driven by Zustand or React Query)
// TODO: Add nested sub-navigation for Settings sections

/**
 * A single navigation item in the sidebar.
 */
export interface NavItem {
  /** Display label */
  label: string;
  /** Route path */
  href: string;
  /** Lucide icon component */
  icon: LucideIcon;
  /** Optional badge text (e.g. unread count) */
  badge?: string;
}

/**
 * Primary sidebar navigation items for the dashboard.
 */
export const sidebarNavItems: NavItem[] = [
  {
    label: "Inbox",
    href: "/inbox",
    icon: Inbox,
    badge: undefined, // TODO: Wire up unread count
  },
  {
    label: "Tasks",
    href: "/tasks",
    icon: CheckSquare,
    badge: undefined, // TODO: Wire up action-required count
  },
  {
    label: "Following",
    href: "/following",
    icon: Eye,
  },
  {
    label: "Summary",
    href: "/summary",
    icon: BarChart3,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
];
