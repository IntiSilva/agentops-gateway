import type { PlannedToolCall } from "@/lib/types/agent";
import type {
  ApprovalStateByCall,
  GatewayDecision,
} from "@/lib/types/gateway";
import type { TraceEvent } from "@/lib/types/trace";

const RUN_TRACE_BASE_TIME_MS = Date.parse("2026-06-14T21:30:00.000Z");
const TRACE_STEP_MS = 60_000;

function traceTimestamp(step: number): string {
  return new Date(RUN_TRACE_BASE_TIME_MS + step * TRACE_STEP_MS).toISOString();
}

function truncateGoal(goal: string): string {
  const trimmed = goal.trim();

  if (trimmed.length <= 120) {
    return trimmed;
  }

  return `${trimmed.slice(0, 117)}...`;
}

export function buildTraceEvents({
  approvals,
  currentGoal,
  decisions,
  goal,
  plan,
  plannerFallbackUsed = false,
  plannerModel,
  planSummary,
  plannerMode = "Mock planner",
  plannerProvider = "mock",
  plannerWarning,
}: {
  approvals: ApprovalStateByCall;
  currentGoal?: string;
  decisions: readonly GatewayDecision[];
  goal: string;
  plan: readonly PlannedToolCall[];
  plannerFallbackUsed?: boolean;
  plannerModel?: string;
  planSummary?: string;
  plannerMode?: string;
  plannerProvider?: string;
  plannerWarning?: string;
}): TraceEvent[] {
  const trimmedCurrentGoal = currentGoal?.trim();
  const hasGoalChanged =
    trimmedCurrentGoal !== undefined &&
    trimmedCurrentGoal.length > 0 &&
    trimmedCurrentGoal !== goal.trim();
  const events: TraceEvent[] = [
    {
      id: "trace-goal",
      type: "goal_received",
      status: "success",
      message: `Goal received: ${truncateGoal(goal)}`,
      timestamp: traceTimestamp(0),
    },
    ...(hasGoalChanged
      ? [
          {
            id: "trace-goal-changed",
            type: "goal_changed" as const,
            status: "pending" as const,
            message:
              "Goal draft changed after the current plan; generate a new plan to update gateway decisions.",
            timestamp: traceTimestamp(1),
          },
        ]
      : []),
    {
      id: "trace-plan",
      type: "agent_plan_generated",
      status: "success",
      message: `${plannerMode} generated ${plan.length} proposed tool calls${planSummary ? `: ${planSummary}` : "."}`,
      timestamp: traceTimestamp(hasGoalChanged ? 2 : 1),
    },
    ...(plannerFallbackUsed
      ? [
          {
            id: "trace-planner-fallback",
            type: "planner_fallback_used" as const,
            status: "warning" as const,
            message: plannerWarning
              ? `Mock fallback used: ${plannerWarning}`
              : "Mock fallback used because OpenRouter was not configured or failed.",
            timestamp: traceTimestamp(hasGoalChanged ? 3 : 2),
          },
        ]
      : []),
    {
      id: "trace-planner-validated",
      type: "planner_output_validated",
      status: "success",
      message:
        plannerProvider === "openrouter" && !plannerFallbackUsed
          ? `OpenRouter response validated${plannerModel ? ` for ${plannerModel}` : ""}.`
          : "Planner output validated against the expected tool-call schema.",
      timestamp: traceTimestamp(
        plannerFallbackUsed ? (hasGoalChanged ? 4 : 3) : hasGoalChanged ? 3 : 2,
      ),
    },
    {
      id: "trace-scan",
      type: "tool_registry_scanned",
      status: "success",
      message:
        "Gateway applied deterministic policy decisions from the tool registry.",
      timestamp: traceTimestamp(
        plannerFallbackUsed ? (hasGoalChanged ? 5 : 4) : hasGoalChanged ? 4 : 3,
      ),
    },
  ];

  decisions.forEach((decision, index) => {
    const baseStep =
      (plannerFallbackUsed ? (hasGoalChanged ? 6 : 5) : hasGoalChanged ? 5 : 4) +
      index * 2;

    events.push({
      id: `trace-policy-${decision.id}`,
      type: "policy_decision_applied",
      status:
        decision.status === "blocked"
          ? "blocked"
          : decision.status === "requires_approval"
            ? "warning"
            : "success",
      message: `${decision.toolName} classified as ${decision.risk} risk; gateway decision is ${decision.status.replaceAll("_", " ")}.`,
      timestamp: traceTimestamp(baseStep),
      relatedTool: decision.toolName,
    });

    if (decision.status === "allowed") {
      events.push({
        id: `trace-allowed-${decision.id}`,
        type: "tool_allowed",
        status: "success",
        message: `${decision.toolName} allowed without human approval.`,
        timestamp: traceTimestamp(baseStep + 1),
        relatedTool: decision.toolName,
      });
    }

    if (decision.status === "blocked") {
      events.push({
        id: `trace-blocked-${decision.id}`,
        type: "tool_blocked",
        status: "blocked",
        message: `${decision.toolName} blocked before execution.`,
        timestamp: traceTimestamp(baseStep + 1),
        relatedTool: decision.toolName,
      });
    }

    if (decision.status === "requires_approval") {
      const approval = approvals[decision.id];

      events.push({
        id: `trace-approval-request-${decision.id}`,
        type: "approval_requested",
        status: approval?.status === "pending" ? "pending" : "warning",
        message: `Approval needed before ${decision.toolName} can proceed.`,
        timestamp: traceTimestamp(baseStep + 1),
        relatedTool: decision.toolName,
      });

      if (approval?.status === "approved" || approval?.status === "rejected") {
        events.push({
          id: `trace-approval-resolution-${decision.id}`,
          type: "approval_resolved",
          status: approval.status === "approved" ? "success" : "blocked",
          message:
            approval.status === "approved"
              ? `Human approved ${decision.toolName}.`
              : `Human rejected ${decision.toolName}.`,
          timestamp: approval.updatedAt ?? traceTimestamp(baseStep + 2),
          relatedTool: decision.toolName,
        });
      }
    }
  });

  return events;
}
