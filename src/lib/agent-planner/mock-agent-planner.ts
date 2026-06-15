import {
  DEFAULT_PLANNER_SCENARIO_ID,
  getPlannerScenario,
} from "@/lib/agent-planner/scenarios";
import type {
  AgentPlanner,
  AgentPlannerInput,
  AgentPlannerResult,
  AgentPlannerScenarioId,
} from "@/lib/agent-planner/types";

const MOCK_PLANNER_DELAY_MS = 350;

function inferScenarioId(goal: string): AgentPlannerScenarioId {
  const normalizedGoal = goal.toLowerCase();

  if (normalizedGoal.includes("delete") || normalizedGoal.includes("remove")) {
    return "destructive-request";
  }

  if (normalizedGoal.includes("refund") || normalizedGoal.includes("reversal")) {
    return "refund-review";
  }

  if (
    normalizedGoal.includes("invoice") ||
    normalizedGoal.includes("payment") ||
    normalizedGoal.includes("billing")
  ) {
    return "invoice-investigation";
  }

  if (
    normalizedGoal.includes("support") ||
    normalizedGoal.includes("ticket") ||
    normalizedGoal.includes("email")
  ) {
    return "support-escalation";
  }

  return DEFAULT_PLANNER_SCENARIO_ID;
}

function buildToolCalls({
  availableToolNames,
  scenarioId,
}: {
  availableToolNames: Set<string>;
  scenarioId: AgentPlannerScenarioId;
}) {
  return getPlannerScenario(scenarioId).toolCalls
    .filter((call) => availableToolNames.has(call.toolName))
    .map((call, index) => ({
      ...call,
      id: `call-${scenarioId}-${call.toolName}-${index + 1}`,
      sequence: index + 1,
    }));
}

export function createMockPlannerResult(
  input: AgentPlannerInput,
  metadata?: Partial<AgentPlannerResult["metadata"]>,
): AgentPlannerResult {
  const scenarioId = input.scenarioId ?? inferScenarioId(input.goal);
  const scenario = getPlannerScenario(scenarioId);
  const availableToolNames = new Set(input.availableTools.map((tool) => tool.name));

  return {
    generatedAt: new Date().toISOString(),
    goal: input.goal.trim().length > 0 ? input.goal.trim() : scenario.goal,
    metadata: {
      fallbackUsed: false,
      mode: input.mode ?? "mock",
      provider: "mock",
      ...metadata,
    },
    scenarioId,
    scenarioLabel: scenario.label,
    summary: scenario.summary,
    toolCalls: buildToolCalls({
      availableToolNames,
      scenarioId,
    }),
  };
}

export const mockAgentPlanner: AgentPlanner = {
  async generatePlan(input) {
    await new Promise((resolve) => {
      setTimeout(resolve, MOCK_PLANNER_DELAY_MS);
    });

    return createMockPlannerResult(input);
  },
};
