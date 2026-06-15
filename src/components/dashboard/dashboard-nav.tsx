import type { DashboardSection } from "@/components/dashboard/dashboard-sections";
import { DASHBOARD_NAV_ITEMS } from "@/components/dashboard/dashboard-sections";
import { cn } from "@/lib/utils";

type DashboardNavProps = {
  activeSection: DashboardSection;
  className?: string;
  onSectionChange: (section: DashboardSection) => void;
  orientation?: "sidebar" | "mobile";
};

export function DashboardNav({
  activeSection,
  className,
  onSectionChange,
  orientation = "sidebar",
}: DashboardNavProps) {
  const isSidebar = orientation === "sidebar";

  return (
    <nav
      aria-label="Dashboard navigation"
      className={cn(
        isSidebar
          ? "flex flex-col gap-1.5"
          : "flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {DASHBOARD_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSectionChange(item.id)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "group flex items-center gap-2 border text-left text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/55 focus-visible:outline-none",
              isSidebar
                ? "rounded-lg px-3 py-2.5"
                : "min-w-max rounded-full px-3 py-2 text-xs",
              isActive
                ? "border-primary/45 bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                : "border-border bg-card text-foreground/75 hover:border-primary/25 hover:bg-primary/10 hover:text-foreground",
            )}
          >
            <Icon className={cn(isSidebar ? "size-4" : "size-3.5")} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
