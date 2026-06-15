import type { PlannedToolCall } from "@/lib/types/agent";
import type {
  ApprovalRecord,
  ApprovalStateByCall,
  GatewayLastRunStatus,
  GatewayRun,
  GatewayRunMetrics,
  ToolRegistryItem,
} from "@/lib/types/gateway";
import type { ToolDefinition, ToolPolicy } from "@/lib/types/tools";
import { buildGatewayDecisions } from "@/lib/gateway/build-gateway-decisions";
import { buildTraceEvents } from "@/lib/gateway/build-trace-events";
import { evaluateToolPolicy } from "@/lib/gateway/policy-engine";

const DEFAULT_APPROVAL: ApprovalRecord = {
  status: "pending",
};

function formatLabel(value: string): string {
  return value.replaceAll("_", " ");
}

function derivesSideEffects(tool: ToolDefinition): boolean {
  return tool.category !== "read";
}

function getPolicyLabel(policy: ToolPolicy): string {
  switch (policy) {
    case "auto_allowed":
      return "Auto allowed";
    case "approval_required":
      return "Approval required";
    case "blocked":
      return "Blocked";
  }
}

function buildRegistryItems(
  tools: readonly ToolDefinition[],
): ToolRegistryItem[] {
  return tools.map((tool) => {
    const evaluation = evaluateToolPolicy(tool);
    const hasSideEffects = derivesSideEffects(tool);

    return {
      name: tool.name,
      description: tool.description,
      category: tool.category,
      categoryLabel: formatLabel(tool.category),
      inputSchemaSummary: tool.inputSchemaSummary,
      owner: tool.owner,
      risk: evaluation.risk,
      policy: evaluation.policy,
      policyLabel: getPolicyLabel(evaluation.policy),
      status: evaluation.status,
      hasSideEffects,
      sideEffectLabel: hasSideEffects ? "Side effects" : "Read only",
      requiresApproval: evaluation.approvalRequired,
      approvalLabel: evaluation.approvalRequired
        ? "Approval required"
        : "No approval required",
    };
  });
}

function getLastRunStatus(
  approvals: ApprovalStateByCall,
): GatewayLastRunStatus {
  const approvalRecords = Object.values(approvals);
  const rejectedCount = approvalRecords.filter(
    (record) => record.status === "rejected",
  ).length;
  const pendingCount = approvalRecords.filter(
    (record) => record.status === "pending",
  ).length;

  if (rejectedCount > 0) {
    return {
      value: "Human rejected",
      detail: `${rejectedCount} approval decision stopped a pending action.`,
      tone: "danger",
    };
  }

  if (pendingCount > 0) {
    return {
      value: "Awaiting approval",
      detail: `${pendingCount} pending action needs a human decision.`,
      tone: "warning",
    };
  }

  return {
    value: "Ready",
    detail: "All approval-required actions have a local decision.",
    tone: "success",
  };
}

function buildMetrics({
  approvals,
  decisions,
  registryItems,
  traceEvents,
}: Pick<GatewayRun, "decisions" | "registryItems" | "traceEvents"> & {
  approvals: ApprovalStateByCall;
}): GatewayRunMetrics {
  return {
    allowedActions: decisions.filter((decision) => decision.status === "allowed")
      .length,
    availableTools: registryItems.length,
    highRiskTools: registryItems.filter((item) => item.risk === "high").length,
    pendingApprovals: Object.values(approvals).filter(
      (record) => record.status === "pending",
    ).length,
    blockedActions: decisions.filter((decision) => decision.status === "blocked")
      .length,
    totalTraceEvents: traceEvents.length,
    blockedTraceEvents: traceEvents.filter((event) => event.status === "blocked")
      .length,
    approvalsRequested: decisions.filter((decision) => decision.approvalRequired)
      .length,
    lastRun: getLastRunStatus(approvals),
  };
}

export function buildGatewayRun({
  approvals,
  currentGoal,
  goal,
  plannedToolCalls,
  plannerFallbackUsed,
  plannerModel,
  planSummary,
  plannerMode,
  plannerProvider,
  plannerWarning,
  tools,
}: {
  approvals: ApprovalStateByCall;
  currentGoal?: string;
  goal: string;
  plannedToolCalls: readonly PlannedToolCall[];
  plannerFallbackUsed?: boolean;
  plannerModel?: string;
  planSummary?: string;
  plannerMode?: string;
  plannerProvider?: string;
  plannerWarning?: string;
  tools: readonly ToolDefinition[];
}): GatewayRun {
  const registryItems = buildRegistryItems(tools);
  const decisions = buildGatewayDecisions(plannedToolCalls, tools);
  const approvalItems = decisions
    .filter((decision) => decision.approvalRequired)
    .map((decision) => ({
      decision,
      record: approvals[decision.id] ?? DEFAULT_APPROVAL,
    }));
  const traceEvents = buildTraceEvents({
    approvals,
    currentGoal,
    decisions,
    goal,
    plan: plannedToolCalls,
    plannerFallbackUsed,
    plannerModel,
    planSummary,
    plannerMode,
    plannerProvider,
    plannerWarning,
  });
  const metrics = buildMetrics({
    approvals,
    decisions,
    registryItems,
    traceEvents,
  });

  return {
    registryItems,
    decisions,
    approvals: approvalItems,
    traceEvents,
    metrics,
  };
}
