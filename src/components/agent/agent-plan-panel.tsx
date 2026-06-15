import { PlannedToolCallCard } from "@/components/agent/planned-tool-call-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { AgentPlannerResult } from "@/lib/agent-planner/types";
import type { PlannedToolCall } from "@/lib/types/agent";

type AgentPlanPanelProps = {
  plannerResult: AgentPlannerResult;
  plan: readonly PlannedToolCall[];
};

function formatGeneratedTime(timestamp: string): string {
  const parsed = new Date(timestamp);

  if (Number.isNaN(parsed.getTime())) {
    return "Unknown time";
  }

  return parsed.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getPlannerLabel(plannerResult: AgentPlannerResult): string {
  if (plannerResult.metadata.provider === "openrouter") {
    return "Live AI planner";
  }

  if (plannerResult.metadata.fallbackUsed) {
    return "Mock fallback";
  }

  return "Mock planner";
}

function getProviderLabel(provider: AgentPlannerResult["metadata"]["provider"]) {
  return provider === "openrouter" ? "OpenRouter" : "Mock";
}

export function AgentPlanPanel({ plannerResult, plan }: AgentPlanPanelProps) {
  const plannerLabel = getPlannerLabel(plannerResult);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Planned tool calls
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            The agent proposes actions; the gateway decides what can run.
          </p>
        </div>
        <span className="rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground">
          {plan.length} calls
        </span>
      </div>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            tone={plannerResult.metadata.fallbackUsed ? "warning" : "info"}
            showDot
          >
            {plannerLabel}
          </StatusBadge>
          <StatusBadge tone="neutral" className="font-mono">
            Provider: {getProviderLabel(plannerResult.metadata.provider)}
          </StatusBadge>
          {plannerResult.metadata.model ? (
            <StatusBadge tone="neutral" className="font-mono">
              Model: {plannerResult.metadata.model}
            </StatusBadge>
          ) : null}
          <StatusBadge tone="neutral">
            {plannerResult.scenarioLabel}
          </StatusBadge>
          <span className="text-xs text-muted-foreground">
            Generated {formatGeneratedTime(plannerResult.generatedAt)}
          </span>
        </div>
        <p className="mt-3 text-sm font-semibold text-foreground">
          Current run
        </p>
        <p className="mt-1 text-sm leading-6 text-foreground/75">
          {plannerResult.summary}
        </p>
        {plannerResult.metadata.message ? (
          <p className="mt-3 rounded-lg border border-[color:var(--status-warning-border)] bg-[color:var(--status-warning-bg)] px-3 py-2 text-sm leading-6 text-[color:var(--status-warning-text)]">
            {plannerResult.metadata.message}
          </p>
        ) : null}
        {plannerResult.metadata.warning ? (
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Warning: {plannerResult.metadata.warning}
          </p>
        ) : null}
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          The planner proposes tool calls only. Gateway validation, risk,
          approvals, and traceability remain deterministic.
        </p>
      </div>

      <div className="grid gap-2">
        {plan.map((call) => (
          <PlannedToolCallCard key={call.id} call={call} />
        ))}
      </div>
    </div>
  );
}
