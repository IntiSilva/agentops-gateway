import {
  Activity,
  Ban,
  CheckCircle2,
  Clock3,
  ClipboardCheck,
  ListChecks,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import type { DashboardSection } from "@/components/dashboard/dashboard-sections";
import { MetricCard } from "@/components/dashboard/metric-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import type { AgentPlannerResult } from "@/lib/agent-planner/types";
import type { GatewayRunMetrics } from "@/lib/types/gateway";

type OverviewSectionProps = {
  metrics: GatewayRunMetrics;
  onSectionChange: (section: DashboardSection) => void;
  plannerResult: AgentPlannerResult;
};

export function OverviewSection({
  metrics,
  onSectionChange,
  plannerResult,
}: OverviewSectionProps) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="AI Agent Control Center"
        title="Review AI-proposed actions before they touch real systems."
        description="AgentOps Gateway sits between a tool-using AI planner and real systems: it validates proposed tool calls, applies deterministic policy, pauses sensitive actions, blocks dangerous ones, and records the trace."
        actions={
          <>
            <Button
              type="button"
              onClick={() => onSectionChange("run-review")}
            >
              <ClipboardCheck className="size-3.5" aria-hidden="true" />
              Review current run
            </Button>
            <Button
              type="button"
              variant="outline"
              className="bg-card"
              onClick={() => onSectionChange("trace")}
            >
              <Activity className="size-3.5" aria-hidden="true" />
              Inspect trace
            </Button>
          </>
        }
      />

      <section
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Gateway overview"
      >
        <MetricCard
          label="Planner mode"
          value={
            plannerResult.metadata.fallbackUsed
              ? "Mock fallback"
              : plannerResult.metadata.mode
          }
          detail={`Provider: ${plannerResult.metadata.provider}`}
          icon={Activity}
          tone="info"
        />
        <MetricCard
          label="Proposed tool calls"
          value={String(plannerResult.toolCalls.length)}
          detail="AI-proposed actions in the current plan."
          icon={ListChecks}
          tone="info"
        />
        <MetricCard
          label="Allowed actions"
          value={String(metrics.allowedActions)}
          detail="Actions that do not need approval."
          icon={CheckCircle2}
          tone="success"
        />
        <MetricCard
          label="Approvals required"
          value={String(metrics.approvalsRequested)}
          detail={`${metrics.pendingApprovals} still waiting on a human.`}
          icon={Clock3}
          tone="warning"
        />
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Blocked actions"
          value={String(metrics.blockedActions)}
          detail="Stopped before execution."
          icon={Ban}
          tone="danger"
        />
        <MetricCard
          label="Gateway policy"
          value="Deterministic"
          detail="The model does not decide what is safe."
          icon={ShieldCheck}
          tone="success"
        />
        <MetricCard
          label="Human-in-the-loop"
          value="Enabled"
          detail="Sensitive actions pause for review."
          icon={ShieldAlert}
          tone="warning"
        />
        <MetricCard
          label="Last run status"
          value={metrics.lastRun.value}
          detail={metrics.lastRun.detail}
          icon={CheckCircle2}
          tone={metrics.lastRun.tone}
        />
      </section>

      <SectionCard
        eyebrow="Product flow"
        title="The demo in one sentence"
        description="Run Review shows the complete control path: AI proposed actions, gateway verdicts, human approval, and trace summary in one place."
        actions={
          <StatusBadge tone={metrics.pendingApprovals > 0 ? "warning" : "success"} showDot>
            {metrics.pendingApprovals > 0 ? "Human review open" : "Locally resolved"}
          </StatusBadge>
        }
      >
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-border bg-muted/45 p-3">
            <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              AI proposes
            </p>
            <p className="mt-1 text-sm leading-6 text-foreground/80">
              The planner returns a validated list of tool-call intentions.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/45 p-3">
            <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Gateway decides
            </p>
            <p className="mt-1 text-sm leading-6 text-foreground/80">
              Deterministic policy allows safe work, requests approval, or blocks danger.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/45 p-3">
            <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Trace explains
            </p>
            <p className="mt-1 text-sm leading-6 text-foreground/80">
              {metrics.totalTraceEvents} events show what happened and why.
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
