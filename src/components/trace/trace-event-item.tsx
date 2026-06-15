import {
  Ban,
  CheckCircle2,
  Clock3,
  CircleDot,
  TriangleAlert,
} from "lucide-react";

import { StatusBadge } from "@/components/dashboard/status-badge";
import type { TraceEvent } from "@/lib/types/trace";
import type { TraceEventStatus } from "@/lib/types/trace-status";
import { cn } from "@/lib/utils";

const STATUS_TONES: Record<
  TraceEventStatus,
  "success" | "warning" | "blocked" | "info"
> = {
  success: "success",
  warning: "warning",
  blocked: "blocked",
  pending: "info",
};

const STATUS_LABELS: Record<TraceEventStatus, string> = {
  success: "Success",
  warning: "Approval needed",
  blocked: "Blocked",
  pending: "Pending",
};

function StatusIcon({ status }: { status: TraceEventStatus }) {
  if (status === "success") {
    return (
      <CheckCircle2
        className="size-4 text-[color:var(--status-success-dot)]"
        aria-hidden="true"
      />
    );
  }

  if (status === "warning") {
    return (
      <TriangleAlert
        className="size-4 text-[color:var(--status-warning-dot)]"
        aria-hidden="true"
      />
    );
  }

  if (status === "blocked") {
    return (
      <Ban
        className="size-4 text-[color:var(--status-blocked-dot)]"
        aria-hidden="true"
      />
    );
  }

  return (
    <Clock3
      className="size-4 text-[color:var(--status-info-dot)]"
      aria-hidden="true"
    />
  );
}

function formatTraceType(type: TraceEvent["type"]): string {
  switch (type) {
    case "goal_received":
      return "Goal received";
    case "goal_changed":
      return "Goal changed";
    case "agent_plan_generated":
      return "Plan generated";
    case "planner_output_validated":
      return "Planner validated";
    case "planner_fallback_used":
      return "Fallback used";
    case "tool_registry_scanned":
      return "Registry scanned";
    case "policy_decision_applied":
      return "Policy decision";
    case "approval_requested":
      return "Approval needed";
    case "tool_allowed":
      return "Tool allowed";
    case "tool_blocked":
      return "Tool blocked";
    case "approval_resolved":
      return "Approval resolved";
  }
}

function formatTraceTime(timestamp: string): string {
  const parsed = new Date(timestamp);

  if (Number.isNaN(parsed.getTime())) {
    return "Unknown time";
  }

  return parsed.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

type TraceEventItemProps = {
  event: TraceEvent;
  isLast?: boolean;
};

export function TraceEventItem({ event, isLast = false }: TraceEventItemProps) {
  return (
    <li className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-3">
      <div className="relative flex justify-center">
        <span
          className={cn(
            "relative z-10 flex size-8 items-center justify-center rounded-full border bg-card shadow-sm",
            event.status === "blocked"
              ? "border-[color:var(--status-blocked-border)]"
              : event.status === "warning"
                ? "border-[color:var(--status-warning-border)]"
                : "border-border",
          )}
        >
          <StatusIcon status={event.status} />
        </span>
        {!isLast ? (
          <span className="absolute top-8 bottom-[-0.75rem] w-px bg-border/90" />
        ) : null}
      </div>

      <article
        className={cn(
          "rounded-xl border bg-card p-3 shadow-sm shadow-primary/5",
          event.status === "blocked"
            ? "border-[color:var(--status-blocked-border)] bg-[color:var(--status-blocked-bg)]"
            : event.status === "warning" || event.status === "pending"
              ? "border-[color:var(--status-warning-border)]"
            : "border-border",
        )}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                {formatTraceType(event.type)}
              </p>
              {event.relatedTool ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-[0.7rem] text-primary">
                  <CircleDot className="size-2.5" aria-hidden="true" />
                  {event.relatedTool}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm leading-6 text-foreground/80">
              {event.message}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
            <StatusBadge tone={STATUS_TONES[event.status]} showDot>
              {STATUS_LABELS[event.status]}
            </StatusBadge>
            <time
              dateTime={event.timestamp}
              className="text-xs tabular-nums text-muted-foreground"
            >
              {formatTraceTime(event.timestamp)}
            </time>
          </div>
        </div>
      </article>
    </li>
  );
}
