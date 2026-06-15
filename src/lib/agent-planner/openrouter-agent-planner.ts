import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateObject } from "ai";
import { z } from "zod";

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
import type { PlannedToolCall } from "@/lib/types/agent";
import type { ToolDefinition } from "@/lib/types/tools";

export const DEFAULT_OPENROUTER_MODEL = "openrouter/free";

const OpenRouterPlannerSchema = z.object({
  summary: z.string().min(1),
  toolCalls: z
    .array(
      z.object({
        input: z.record(z.string(), z.unknown()),
        reasoning: z.string().min(1),
        toolName: z.string().min(1),
      }),
    )
    .min(1),
});

type OpenRouterPlannerOutput = z.infer<typeof OpenRouterPlannerSchema>;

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

function summarizeInput(input: Record<string, unknown>): string {
  const entries = Object.entries(input);

  if (entries.length === 0) {
    return "input: {}";
  }

  return entries
    .map(([key, value]) => {
      if (
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
      ) {
        return `${key}: ${String(value)}`;
      }

      return `${key}: ${JSON.stringify(value)}`;
    })
    .join(", ");
}

export function normalizeOpenRouterPlannerOutput({
  availableTools,
  output,
  scenarioId,
}: {
  availableTools: readonly ToolDefinition[];
  output: OpenRouterPlannerOutput;
  scenarioId: AgentPlannerScenarioId;
}): PlannedToolCall[] {
  const knownToolNames = new Set(availableTools.map((tool) => tool.name));

  return output.toolCalls
    .filter((call) => knownToolNames.has(call.toolName))
    .map((call, index) => ({
      id: `call-openrouter-${scenarioId}-${call.toolName}-${index + 1}`,
      inputSummary: summarizeInput(call.input),
      requestedAction: call.reasoning,
      sequence: index + 1,
      toolName: call.toolName,
    }));
}

function buildPlannerPrompt({
  availableTools,
  goal,
  scenarioId,
}: AgentPlannerInput): string {
  const scenario = scenarioId ? getPlannerScenario(scenarioId) : undefined;
  const toolRegistry = availableTools
    .map(
      (tool) =>
        `- ${tool.name}: ${tool.description} (category: ${tool.category}, owner: ${tool.owner})`,
    )
    .join("\n");

  return [
    `User goal: ${goal}`,
    scenario ? `Selected scenario: ${scenario.label}` : undefined,
    "",
    "Available tool registry:",
    toolRegistry,
    "",
    "Return the minimum useful tool-call plan. The deterministic gateway will evaluate the plan after generation.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function createOpenRouterAgentPlanner({
  apiKey,
  model = DEFAULT_OPENROUTER_MODEL,
}: {
  apiKey: string;
  model?: string;
}): AgentPlanner {
  const openrouter = createOpenRouter({
    apiKey,
    compatibility: "strict",
    headers: {
      "X-Title": "AgentOps Gateway",
    },
  });

  return {
    async generatePlan(input) {
      const scenarioId = input.scenarioId ?? inferScenarioId(input.goal);
      const scenario = getPlannerScenario(scenarioId);
      const result = await generateObject({
        model: openrouter.chat(model),
        schema: OpenRouterPlannerSchema,
        system: `You are an agent planner for AgentOps Gateway.

Your job is to propose a concise tool-call plan for the given user goal.

You can only propose tool calls.
You cannot approve tool calls.
You cannot block tool calls.
You cannot classify risk.
You cannot execute tools.
You cannot decide policy.
You cannot invent tools.

Only use tools from the provided tool registry.

If the goal requires a tool that is not available, do not invent it.
Instead, produce the closest safe plan using available tools and explain the gap in the summary.

Prefer the minimum number of tool calls needed.
Leave safety, approval, blocking, and execution decisions to the deterministic gateway.`,
        prompt: buildPlannerPrompt(input),
      });

      const toolCalls = normalizeOpenRouterPlannerOutput({
        availableTools: input.availableTools,
        output: result.object,
        scenarioId,
      });

      if (toolCalls.length === 0) {
        throw new Error("OpenRouter returned no valid known tool calls.");
      }

      return {
        generatedAt: new Date().toISOString(),
        goal: input.goal.trim().length > 0 ? input.goal.trim() : scenario.goal,
        metadata: {
          fallbackUsed: false,
          mode: input.mode ?? "openrouter",
          model,
          provider: "openrouter",
        },
        scenarioId,
        scenarioLabel: scenario.label,
        summary: result.object.summary,
        toolCalls,
      } satisfies AgentPlannerResult;
    },
  };
}
