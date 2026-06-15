import { EmptyState } from "@/components/dashboard/empty-state";
import { MetricCard } from "@/components/dashboard/metric-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Ban, ClipboardCheck, ListChecks } from "lucide-react";
import { TraceEventItem } from "@/components/trace/trace-event-item";
import type { GatewayRunMetrics } from "@/lib/types/gateway";
import type { TraceEvent } from "@/lib/types/trace";

type TraceViewerProps = {
  events: readonly TraceEvent[];
  metrics: Pick<
    GatewayRunMetrics,
    "approvalsRequested" | "blockedTraceEvents" | "totalTraceEvents"
  >;
};

export function TraceViewer({ events, metrics }: TraceViewerProps) {
  if (events.length === 0) {
    return (
      <EmptyState
        title="Trace is empty"
        description="Run activity will appear here after a goal is received."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        <MetricCard
          label="Trace events"
          value={String(metrics.totalTraceEvents)}
          detail="Goal, planner, policy, and human review entries."
          icon={ListChecks}
          tone="info"
        />
        <MetricCard
          label="Blocked entries"
          value={String(metrics.blockedTraceEvents)}
          detail="Dangerous actions stopped before execution."
          icon={Ban}
          tone="danger"
        />
        <MetricCard
          label="Approvals"
          value={String(metrics.approvalsRequested)}
          detail="Sensitive actions that require human review."
          icon={ClipboardCheck}
          tone="warning"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/45 p-3">
        <StatusBadge tone="info" showDot>
          Planner output validated
        </StatusBadge>
        <StatusBadge tone="success" showDot>
          Deterministic policy applied
        </StatusBadge>
        <StatusBadge tone="warning" showDot>
          Human review traceable
        </StatusBadge>
      </div>

      <ol className="grid gap-3" aria-label="Gateway trace timeline">
        {events.map((event, index) => (
          <TraceEventItem
            key={event.id}
            event={event}
            isLast={index === events.length - 1}
          />
        ))}
      </ol>
    </div>
  );
}
