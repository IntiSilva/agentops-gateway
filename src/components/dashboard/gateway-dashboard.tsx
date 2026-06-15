"use client";

import { useMemo, useState } from "react";

import { AppShell } from "@/components/dashboard/app-shell";
import type { DashboardSection } from "@/components/dashboard/dashboard-sections";
import { SectionRenderer } from "@/components/dashboard/sections/section-renderer";
import {
  DEFAULT_PLANNER_SCENARIO_ID,
  getPlannerScenario,
  PLANNER_SCENARIOS,
} from "@/lib/agent-planner/scenarios";
import { createMockPlannerResult } from "@/lib/agent-planner/mock-agent-planner";
import type {
  AgentPlannerResult,
  AgentPlannerScenarioId,
} from "@/lib/agent-planner/types";
import { MOCK_TOOLS } from "@/lib/data/mock-tools";
import { buildGatewayRun } from "@/lib/gateway/build-gateway-run";
import type {
  ApprovalStateByCall,
  GatewayDecision,
} from "@/lib/types/gateway";

function createInitialApprovalState(
  decisions: readonly GatewayDecision[],
): ApprovalStateByCall {
  return decisions.reduce<ApprovalStateByCall>((state, decision) => {
    if (decision.approvalRequired) {
      state[decision.id] = {
        status: "pending",
      };
    }

    return state;
  }, {});
}

function getPlannerDisplayLabel(result: AgentPlannerResult): string {
  if (result.metadata.provider === "openrouter") {
    return "Live AI planner";
  }

  if (result.metadata.fallbackUsed) {
    return "Mock fallback";
  }

  return "Mock planner";
}

export function GatewayDashboard() {
  const [activeSection, setActiveSection] =
    useState<DashboardSection>("overview");
  const initialScenario = getPlannerScenario(DEFAULT_PLANNER_SCENARIO_ID);
  const [selectedScenarioId, setSelectedScenarioId] =
    useState<AgentPlannerScenarioId>(DEFAULT_PLANNER_SCENARIO_ID);
  const [goal, setGoal] = useState(initialScenario.goal);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [plannerResult, setPlannerResult] = useState<AgentPlannerResult>(() =>
    createMockPlannerResult(
      {
        availableTools: MOCK_TOOLS,
        goal: initialScenario.goal,
        mode: "auto",
        scenarioId: DEFAULT_PLANNER_SCENARIO_ID,
      },
      {
        fallbackUsed: true,
        message:
          "Generate a plan to use the configured planner. The initial run uses deterministic mock data.",
        mode: "auto",
        provider: "mock",
      },
    ),
  );
  const initialRun = useMemo(
    () =>
      buildGatewayRun({
        approvals: {},
        currentGoal: initialScenario.goal,
        goal: plannerResult.goal,
        plannedToolCalls: plannerResult.toolCalls,
        plannerFallbackUsed: plannerResult.metadata.fallbackUsed,
        plannerMode: getPlannerDisplayLabel(plannerResult),
        plannerModel: plannerResult.metadata.model,
        plannerProvider: plannerResult.metadata.provider,
        plannerWarning: plannerResult.metadata.warning,
        planSummary: plannerResult.summary,
        tools: MOCK_TOOLS,
      }),
    [initialScenario.goal, plannerResult],
  );
  const [approvals, setApprovals] = useState<ApprovalStateByCall>(() =>
    createInitialApprovalState(initialRun.decisions),
  );

  const run = useMemo(
    () =>
      buildGatewayRun({
        approvals,
        currentGoal: goal,
        goal: plannerResult.goal,
        plannedToolCalls: plannerResult.toolCalls,
        plannerFallbackUsed: plannerResult.metadata.fallbackUsed,
        plannerMode: getPlannerDisplayLabel(plannerResult),
        plannerModel: plannerResult.metadata.model,
        plannerProvider: plannerResult.metadata.provider,
        plannerWarning: plannerResult.metadata.warning,
        planSummary: plannerResult.summary,
        tools: MOCK_TOOLS,
      }),
    [approvals, goal, plannerResult],
  );

  function handleScenarioChange(scenarioId: AgentPlannerScenarioId) {
    const scenario = getPlannerScenario(scenarioId);

    setSelectedScenarioId(scenarioId);
    setGoal(scenario.goal);
  }

  function handleResetGoalToScenario() {
    setGoal(getPlannerScenario(selectedScenarioId).goal);
  }

  async function handleGeneratePlan() {
    setIsGeneratingPlan(true);

    try {
      const response = await fetch("/api/planner", {
        body: JSON.stringify({
          availableTools: MOCK_TOOLS.map((tool) => ({
            category: tool.category,
            description: tool.description,
            name: tool.name,
            owner: tool.owner,
          })),
          goal,
          scenarioId: selectedScenarioId,
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const payload = (await response.json()) as {
        result?: AgentPlannerResult;
      };

      if (!response.ok || !payload.result) {
        throw new Error("Planner API did not return a valid plan.");
      }

      const nextPlannerResult = payload.result;
      const nextRun = buildGatewayRun({
        approvals: {},
        currentGoal: nextPlannerResult.goal,
        goal: nextPlannerResult.goal,
        plannedToolCalls: nextPlannerResult.toolCalls,
        plannerFallbackUsed: nextPlannerResult.metadata.fallbackUsed,
        plannerMode: getPlannerDisplayLabel(nextPlannerResult),
        plannerModel: nextPlannerResult.metadata.model,
        plannerProvider: nextPlannerResult.metadata.provider,
        plannerWarning: nextPlannerResult.metadata.warning,
        planSummary: nextPlannerResult.summary,
        tools: MOCK_TOOLS,
      });

      setPlannerResult(nextPlannerResult);
      setApprovals(createInitialApprovalState(nextRun.decisions));
    } catch (error) {
      const fallbackResult = createMockPlannerResult(
        {
          availableTools: MOCK_TOOLS,
          goal,
          mode: "auto",
          scenarioId: selectedScenarioId,
        },
        {
          fallbackUsed: true,
          message:
            "OpenRouter is not configured or failed. Using deterministic mock fallback.",
          mode: "auto",
          provider: "mock",
          warning:
            error instanceof Error
              ? error.message
              : "Planner API request failed.",
        },
      );
      const fallbackRun = buildGatewayRun({
        approvals: {},
        currentGoal: fallbackResult.goal,
        goal: fallbackResult.goal,
        plannedToolCalls: fallbackResult.toolCalls,
        plannerFallbackUsed: fallbackResult.metadata.fallbackUsed,
        plannerMode: getPlannerDisplayLabel(fallbackResult),
        plannerModel: fallbackResult.metadata.model,
        plannerProvider: fallbackResult.metadata.provider,
        plannerWarning: fallbackResult.metadata.warning,
        planSummary: fallbackResult.summary,
        tools: MOCK_TOOLS,
      });

      setPlannerResult(fallbackResult);
      setApprovals(createInitialApprovalState(fallbackRun.decisions));
    } finally {
      setIsGeneratingPlan(false);
    }
  }

  function handleApprove(decisionId: string) {
    setApprovals((current) => ({
      ...current,
      [decisionId]: {
        status: "approved",
        updatedAt: new Date().toISOString(),
      },
    }));
  }

  function handleReject(decisionId: string, note: string) {
    const trimmedNote = note.trim();

    setApprovals((current) => ({
      ...current,
      [decisionId]: {
        status: "rejected",
        note: trimmedNote.length > 0 ? trimmedNote : undefined,
        updatedAt: new Date().toISOString(),
      },
    }));
  }

  return (
    <AppShell
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <SectionRenderer
        activeSection={activeSection}
        goal={goal}
        isGeneratingPlan={isGeneratingPlan}
        onApprove={handleApprove}
        onGeneratePlan={handleGeneratePlan}
        onGoalChange={setGoal}
        onReject={handleReject}
        onResetGoalToScenario={handleResetGoalToScenario}
        onScenarioChange={handleScenarioChange}
        onSectionChange={setActiveSection}
        plannerResult={plannerResult}
        run={run}
        scenarios={PLANNER_SCENARIOS}
        selectedScenarioId={selectedScenarioId}
      />
    </AppShell>
  );
}
