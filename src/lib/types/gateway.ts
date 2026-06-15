import type { ToolPolicy, ToolRisk } from "@/lib/types/tools";
import type { TraceEvent } from "@/lib/types/trace";

export type GatewayDecisionStatus =
  | "allowed"
  | "requires_approval"
  | "blocked";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type ApprovalRecord = {
  status: ApprovalStatus;
  note?: string;
  updatedAt?: string;
};

export type ApprovalStateByCall = Record<string, ApprovalRecord>;

export type GatewayDecision = {
  id: string;
  sequence: number;
  toolName: string;
  requestedAction: string;
  inputSummary: string;
  risk: ToolRisk;
  policy: ToolPolicy;
  status: GatewayDecisionStatus;
  reason: string;
  approvalRequired: boolean;
};

export type ToolRegistryItem = {
  name: string;
  description: string;
  category: string;
  categoryLabel: string;
  inputSchemaSummary: string;
  owner: string;
  risk: ToolRisk;
  policy: ToolPolicy;
  policyLabel: string;
  status: GatewayDecisionStatus;
  hasSideEffects: boolean;
  sideEffectLabel: string;
  requiresApproval: boolean;
  approvalLabel: string;
};

export type GatewayApprovalItem = {
  decision: GatewayDecision;
  record: ApprovalRecord;
};

export type GatewayLastRunStatus = {
  detail: string;
  tone: "success" | "warning" | "danger" | "info";
  value: string;
};

export type GatewayRunMetrics = {
  allowedActions: number;
  availableTools: number;
  highRiskTools: number;
  pendingApprovals: number;
  blockedActions: number;
  totalTraceEvents: number;
  blockedTraceEvents: number;
  approvalsRequested: number;
  lastRun: GatewayLastRunStatus;
};

export type GatewayRun = {
  registryItems: ToolRegistryItem[];
  decisions: GatewayDecision[];
  approvals: GatewayApprovalItem[];
  traceEvents: TraceEvent[];
  metrics: GatewayRunMetrics;
};
