import type { TraceEventStatus } from "@/lib/types/trace-status";

export type TraceEventType =
  | "goal_received"
  | "goal_changed"
  | "agent_plan_generated"
  | "planner_output_validated"
  | "planner_fallback_used"
  | "tool_registry_scanned"
  | "policy_decision_applied"
  | "approval_requested"
  | "tool_allowed"
  | "tool_blocked"
  | "approval_resolved";

export type TraceEvent = {
  id: string;
  type: TraceEventType;
  status: TraceEventStatus;
  message: string;
  timestamp: string;
  relatedTool?: string;
};
