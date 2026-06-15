import { AgentGoalForm } from "@/components/agent/agent-goal-form";
import { AgentPlanPanel } from "@/components/agent/agent-plan-panel";
import { SectionCard } from "@/components/dashboard/section-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type {
  AgentPlannerResult,
  AgentPlannerScenario,
  AgentPlannerScenarioId,
} from "@/lib/agent-planner/types";
import type { PlannedToolCall } from "@/lib/types/agent";

type AgentRunSectionProps = {
  goal: string;
  isGenerating: boolean;
  onGoalChange: (goal: string) => void;
  onGeneratePlan: () => void;
  onResetToSample: () => void;
  onScenarioChange: (scenarioId: AgentPlannerScenarioId) => void;
  plannerResult: AgentPlannerResult;
  plan: readonly PlannedToolCall[];
  scenarios: readonly AgentPlannerScenario[];
  selectedScenarioId: AgentPlannerScenarioId;
};

function getPlannerLabel(plannerResult: AgentPlannerResult): string {
  if (plannerResult.metadata.provider === "openrouter") {
    return "Live AI planner";
  }

  if (plannerResult.metadata.fallbackUsed) {
    return "Mock fallback";
  }

  return "Mock planner";
}

export function AgentRunSection({
  goal,
  isGenerating,
  onGoalChange,
  onGeneratePlan,
  onResetToSample,
  onScenarioChange,
  plannerResult,
  plan,
  scenarios,
  selectedScenarioId,
}: AgentRunSectionProps) {
  const plannerLabel = getPlannerLabel(plannerResult);

  return (
    <SectionCard
      eyebrow="Agent run simulator"
      title="Goal and generated plan"
      description="Live AI can propose a plan when OpenRouter is configured; deterministic mock fallback keeps the gateway usable without a key."
      actions={
        <StatusBadge
          tone={plannerResult.metadata.fallbackUsed ? "warning" : "info"}
          showDot
        >
          {plannerLabel}
        </StatusBadge>
      }
    >
      <div className="grid gap-4 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <AgentGoalForm
          goal={goal}
          isGenerating={isGenerating}
          onGoalChange={onGoalChange}
          onGeneratePlan={onGeneratePlan}
          onResetToSample={onResetToSample}
          onScenarioChange={onScenarioChange}
          plannerLabel={plannerLabel}
          scenarios={scenarios}
          selectedScenarioId={selectedScenarioId}
        />
        <AgentPlanPanel plannerResult={plannerResult} plan={plan} />
      </div>
    </SectionCard>
  );
}
