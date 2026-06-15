import type { LucideIcon } from "lucide-react";
import {
  Activity,
  ListChecks,
  Route,
  ShieldCheck,
  Wrench,
} from "lucide-react";

export type DashboardSection =
  | "overview"
  | "run-review"
  | "tools"
  | "policies"
  | "trace";

export type DashboardNavItem = {
  icon: LucideIcon;
  id: DashboardSection;
  label: string;
};

export const DASHBOARD_NAV_ITEMS: DashboardNavItem[] = [
  { id: "overview", icon: Activity, label: "Overview" },
  { id: "run-review", icon: Route, label: "Run Review" },
  { id: "tools", icon: Wrench, label: "Tool Registry" },
  { id: "policies", icon: ShieldCheck, label: "Policies" },
  { id: "trace", icon: ListChecks, label: "Trace" },
];
