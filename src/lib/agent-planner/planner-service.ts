import { createMockPlannerResult } from "@/lib/agent-planner/mock-agent-planner";
import {
  createOpenRouterAgentPlanner,
  DEFAULT_OPENROUTER_MODEL,
} from "@/lib/agent-planner/openrouter-agent-planner";
import type {
  AgentPlannerInput,
  AgentPlannerMode,
  AgentPlannerResult,
} from "@/lib/agent-planner/types";

const FALLBACK_MESSAGE =
  "OpenRouter is not configured or failed. Using deterministic mock fallback.";

function normalizePlannerMode(mode?: string): AgentPlannerMode {
  if (mode === "openrouter" || mode === "mock" || mode === "auto") {
    return mode;
  }

  return "auto";
}

function createFallbackPlan({
  input,
  mode,
  warning,
}: {
  input: AgentPlannerInput;
  mode: AgentPlannerMode;
  warning: string;
}): AgentPlannerResult {
  return createMockPlannerResult(
    {
      ...input,
      mode,
    },
    {
      fallbackUsed: true,
      message: FALLBACK_MESSAGE,
      mode,
      provider: "mock",
      warning,
    },
  );
}

export async function generateAgentPlan(
  input: AgentPlannerInput,
): Promise<AgentPlannerResult> {
  const mode = normalizePlannerMode(input.mode ?? process.env.AGENT_PLANNER_MODE);

  if (mode === "mock") {
    return createMockPlannerResult({
      ...input,
      mode,
    });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL ?? DEFAULT_OPENROUTER_MODEL;

  if (!apiKey) {
    return createFallbackPlan({
      input,
      mode,
      warning: "OpenRouter API key is not configured.",
    });
  }

  try {
    const openRouterPlanner = createOpenRouterAgentPlanner({
      apiKey,
      model,
    });

    return await openRouterPlanner.generatePlan({
      ...input,
      mode,
    });
  } catch (error) {
    return createFallbackPlan({
      input,
      mode,
      warning:
        error instanceof Error
          ? error.message
          : "OpenRouter planner returned an invalid response.",
    });
  }
}

export function getConfiguredPlannerMode(): AgentPlannerMode {
  return normalizePlannerMode(process.env.AGENT_PLANNER_MODE);
}
