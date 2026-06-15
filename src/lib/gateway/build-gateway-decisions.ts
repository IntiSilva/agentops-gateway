import type { PlannedToolCall } from "@/lib/types/agent";
import type { GatewayDecision } from "@/lib/types/gateway";
import type { ToolDefinition } from "@/lib/types/tools";
import { evaluateToolPolicy } from "@/lib/gateway/policy-engine";

export function buildGatewayDecisions(
  plannedCalls: readonly PlannedToolCall[],
  tools: readonly ToolDefinition[],
): GatewayDecision[] {
  const toolsByName = new Map(tools.map((tool) => [tool.name, tool]));

  return plannedCalls.map((plannedCall) => {
    const evaluation = evaluateToolPolicy(toolsByName.get(plannedCall.toolName));

    return {
      id: plannedCall.id,
      sequence: plannedCall.sequence,
      toolName: plannedCall.toolName,
      requestedAction: plannedCall.requestedAction,
      inputSummary: plannedCall.inputSummary,
      risk: evaluation.risk,
      policy: evaluation.policy,
      status: evaluation.status,
      reason: evaluation.reason,
      approvalRequired: evaluation.approvalRequired,
    };
  });
}
