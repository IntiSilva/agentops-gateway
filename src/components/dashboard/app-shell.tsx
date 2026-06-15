import type { ReactNode } from "react";
import { Bot, ShieldCheck } from "lucide-react";

import { StatusBadge } from "@/components/dashboard/status-badge";
import type { DashboardSection } from "@/components/dashboard/dashboard-sections";
import { ThemeModeToggle } from "@/components/theme/theme-mode-toggle";

import { DashboardNav } from "./dashboard-nav";

type AppShellProps = {
  activeSection: DashboardSection;
  children: ReactNode;
  onSectionChange: (section: DashboardSection) => void;
};

export function AppShell({
  activeSection,
  children,
  onSectionChange,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm shadow-primary/10">
        <div className="mx-auto flex w-full max-w-[1500px] items-center gap-3 px-4 py-3 sm:px-5 lg:px-6">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/15">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate font-heading text-sm font-semibold">
              AgentOps Gateway
            </p>
            <p className="truncate text-xs text-sidebar-foreground/60">
              AI Agent Control Center
            </p>
          </div>

          <div className="ml-auto hidden items-center gap-2 sm:flex">
            <StatusBadge tone="info" showDot>
              Traceable run
            </StatusBadge>
            <StatusBadge tone="success" showDot>
              Deterministic gateway
            </StatusBadge>
          </div>
          <ThemeModeToggle />
        </div>
        <div className="border-t border-sidebar-border bg-sidebar/95 px-4 py-2 lg:hidden">
          <DashboardNav
            activeSection={activeSection}
            onSectionChange={onSectionChange}
            orientation="mobile"
          />
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1500px] gap-5 px-4 py-5 sm:px-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-6">
        <aside className="sticky top-24 hidden h-[calc(100dvh-7rem)] rounded-xl border border-border bg-card p-3 shadow-sm shadow-primary/5 lg:block">
          <div className="mb-4 rounded-lg border border-border bg-muted/55 p-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                <Bot className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-heading text-sm font-semibold text-foreground">
                  Run Review
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  AI proposal to policy verdict
                </p>
              </div>
            </div>
          </div>
          <DashboardNav
            activeSection={activeSection}
            onSectionChange={onSectionChange}
          />
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
