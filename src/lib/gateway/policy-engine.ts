import type { GatewayDecisionStatus } from "@/lib/types/gateway";
import type { ToolDefinition, ToolPolicy, ToolRisk } from "@/lib/types/tools";
import { scanToolRisk } from "@/lib/gateway/scan-tool-risk";

export type PolicyEvaluation = {
  risk: ToolRisk;
  policy: ToolPolicy;
  status: GatewayDecisionStatus;
  reason: string;
  approvalRequired: boolean;
};

export function evaluateToolPolicy(
  tool: ToolDefinition | undefined,
): PolicyEvaluation {
  const risk = scanToolRisk(tool);

  if (!tool) {
    return {
      risk,
      policy: "blocked",
      status: "blocked",
      approvalRequired: false,
      reason:
        "Tool is not registered, so the gateway cannot validate its behavior.",
    };
  }

  switch (tool.category) {
    case "read":
      return {
        risk,
        policy: "auto_allowed",
        status: "allowed",
        approvalRequired: false,
        reason: "Read-only tools can run because they do not mutate systems.",
      };
    case "internal_write":
      return {
        risk,
        policy: "auto_allowed",
        status: "allowed",
        approvalRequired: false,
        reason:
          "Internal writes stay within controlled systems and are captured in the trace.",
      };
    case "external_side_effect":
      return {
        risk,
        policy: "approval_required",
        status: "requires_approval",
        approvalRequired: true,
        reason:
          "External side effects require human approval before the action can proceed.",
      };
    case "financial":
      return {
        risk,
        policy: "approval_required",
        status: "requires_approval",
        approvalRequired: true,
        reason:
          "Financial actions require human approval and an auditable decision.",
      };
    case "destructive":
      return {
        risk,
        policy: "blocked",
        status: "blocked",
        approvalRequired: false,
        reason:
          "Destructive actions are blocked by policy in this static gateway.",
      };
  }
}
