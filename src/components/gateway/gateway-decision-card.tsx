import { Ban, CheckCircle2, Clock3 } from "lucide-react";

import { StatusBadge } from "@/components/dashboard/status-badge";
import { ToolRiskBadge } from "@/components/tools/tool-risk-badge";
import type { GatewayDecision } from "@/lib/types/gateway";
import { cn } from "@/lib/utils";

const DECISION_LABELS: Record<GatewayDecision["status"], string> = {
  allowed: "Allowed",
  requires_approval: "Requires approval",
  blocked: "Blocked",
};

const DECISION_TONES: Record<
  GatewayDecision["status"],
  "success" | "warning" | "blocked"
> = {
  allowed: "success",
  requires_approval: "warning",
  blocked: "blocked",
};

function DecisionIcon({ status }: { status: GatewayDecision["status"] }) {
  if (status === "allowed") {
    return <CheckCircle2 className="size-4" aria-hidden="true" />;
  }

  if (status === "requires_approval") {
    return <Clock3 className="size-4" aria-hidden="true" />;
  }

  return <Ban className="size-4" aria-hidden="true" />;
}

function formatPolicy(policy: GatewayDecision["policy"]): string {
  return policy.replaceAll("_", " ");
}

type GatewayDecisionCardProps = {
  decision: GatewayDecision;
};

export function GatewayDecisionCard({ decision }: GatewayDecisionCardProps) {
  return (
    <article
      className={cn(
        "rounded-xl border bg-card p-4 shadow-sm",
        "bg-card shadow-primary/5",
        decision.status === "allowed" &&
          "border-[color:var(--status-success-border)]",
        decision.status === "requires_approval" &&
          "border-[color:var(--status-warning-border)]",
        decision.status === "blocked" &&
          "border-[color:var(--status-blocked-border)]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground/75">
              {decision.sequence}
            </span>
            <h3 className="break-all font-mono text-sm font-semibold text-foreground">
              {decision.toolName}
            </h3>
          </div>
          <p className="mt-2 text-sm leading-6 text-foreground/75">
            {decision.requestedAction}
          </p>
        </div>
        <StatusBadge tone={DECISION_TONES[decision.status]} showDot>
          <DecisionIcon status={decision.status} />
          {DECISION_LABELS[decision.status]}
        </StatusBadge>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <ToolRiskBadge risk={decision.risk} />
        <StatusBadge tone="neutral">Policy: {formatPolicy(decision.policy)}</StatusBadge>
        <StatusBadge tone={decision.approvalRequired ? "warning" : "success"}>
          {decision.approvalRequired ? "Human approval needed" : "No approval needed"}
        </StatusBadge>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1.2fr]">
        <div className="rounded-lg border border-border bg-muted/55 p-3">
          <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Requested input
          </p>
          <p className="mt-1 break-words font-mono text-xs leading-5 text-foreground/75">
            {decision.inputSummary}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-muted/55 p-3">
          <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Reason
          </p>
          <p className="mt-1 text-sm leading-6 text-foreground/75">
            {decision.reason}
          </p>
        </div>
      </div>
    </article>
  );
}
