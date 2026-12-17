import {
  BarChart3,
  Bell,
  CalendarDays,
  Columns3,
  FileBarChart2,
  LayoutDashboard,
  ListTodo,
  NotebookPen,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { TranslationKey } from "./i18n";

export interface NavItem {
  href: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
  badge?: "notifications";
}

export const primaryNav: NavItem[] = [
  { href: "/dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
  { href: "/tasks", labelKey: "nav.tasks", icon: ListTodo },
  { href: "/calendar", labelKey: "nav.calendar", icon: CalendarDays },
  { href: "/board", labelKey: "nav.board", icon: Columns3 },
  { href: "/analytics", labelKey: "nav.analytics", icon: BarChart3 },
  { href: "/reports", labelKey: "nav.reports", icon: FileBarChart2 },
  { href: "/notes", labelKey: "nav.notes", icon: NotebookPen },
];

export const secondaryNav: NavItem[] = [
  { href: "/notifications", labelKey: "nav.notifications", icon: Bell, badge: "notifications" },
  { href: "/settings", labelKey: "nav.settings", icon: Settings },
];

export const pageTitles: Record<string, TranslationKey> = {
  "/dashboard": "nav.dashboard",
  "/tasks": "nav.tasks",
  "/calendar": "nav.calendar",
  "/board": "nav.board",
  "/analytics": "nav.analytics",
  "/reports": "nav.reports",
  "/notes": "nav.notes",
  "/notifications": "nav.notifications",
  "/settings": "nav.settings",
  "/profile": "nav.profile",
};

export const workspaces = [
  { id: "personal", name: "Aria's Studio", plan: "Pro" as const, accent: "#8075FF" },
  { id: "product", name: "Northwind Product", plan: "Business" as const, accent: "#35D6E8" },
  { id: "design", name: "Aurora Design Lab", plan: "Pro" as const, accent: "#A78BFA" },
];
