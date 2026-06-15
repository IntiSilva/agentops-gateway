import { NextResponse } from "next/server";
import { z } from "zod";

import { PLANNER_SCENARIOS } from "@/lib/agent-planner/scenarios";
import { generateAgentPlan } from "@/lib/agent-planner/planner-service";
import type {
  AgentPlannerMode,
  AgentPlannerScenarioId,
} from "@/lib/agent-planner/types";
import { MOCK_TOOLS } from "@/lib/data/mock-tools";

const PlannerRequestSchema = z.object({
  availableTools: z
    .array(
      z.object({
        category: z.string().optional(),
        description: z.string().optional(),
        name: z.string(),
        owner: z.string().optional(),
      }),
    )
    .optional(),
  goal: z.string().min(1).max(2_000),
  scenarioId: z
    .enum([
      "support-escalation",
      "invoice-investigation",
      "refund-review",
      "destructive-request",
      "mixed-risk-run",
    ])
    .optional(),
});

function getScenarioId(
  scenarioId: AgentPlannerScenarioId | undefined,
): AgentPlannerScenarioId | undefined {
  if (!scenarioId) {
    return undefined;
  }

  return PLANNER_SCENARIOS.some((scenario) => scenario.id === scenarioId)
    ? scenarioId
    : undefined;
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: "Invalid planner request.",
      },
      { status: 400 },
    );
  }

  const parsedBody = PlannerRequestSchema.safeParse(body);

  if (!parsedBody.success) {
    return NextResponse.json(
      {
        error: "Invalid planner request.",
      },
      { status: 400 },
    );
  }

  const result = await generateAgentPlan({
    availableTools: MOCK_TOOLS,
    goal: parsedBody.data.goal,
    mode: process.env.AGENT_PLANNER_MODE as AgentPlannerMode | undefined,
    scenarioId: getScenarioId(parsedBody.data.scenarioId),
  });

  return NextResponse.json({
    metadata: result.metadata,
    result,
  });
}
