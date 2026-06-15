import { SectionCard } from "@/components/dashboard/section-card";
import { TraceViewer } from "@/components/trace/trace-viewer";
import type { GatewayRunMetrics } from "@/lib/types/gateway";
import type { TraceEvent } from "@/lib/types/trace";

type TraceSectionProps = {
  events: readonly TraceEvent[];
  metrics: Pick<
    GatewayRunMetrics,
    "approvalsRequested" | "blockedTraceEvents" | "totalTraceEvents"
  >;
};

export function TraceSection({ events, metrics }: TraceSectionProps) {
  return (
    <SectionCard
      eyebrow="Trace viewer"
      title="Full run trace"
      description="Trace entries are built from the goal, validated planner output, deterministic gateway policy, blocked actions, and local approval decisions."
    >
      <TraceViewer events={events} metrics={metrics} />
    </SectionCard>
  );
}
