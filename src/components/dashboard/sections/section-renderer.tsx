"use client";

import dynamic from "next/dynamic";

import type { DashboardSection } from "@/components/dashboard/dashboard-sections";
import { OverviewSection } from "@/components/dashboard/sections/overview-section";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  AgentPlannerResult,
  AgentPlannerScenario,
  AgentPlannerScenarioId,
} from "@/lib/agent-planner/types";
import type { GatewayRun } from "@/lib/types/gateway";

const ToolsSection = dynamic(() =>
  import("@/components/dashboard/sections/tools-section").then(
    (module) => module.ToolsSection,
  ),
  { loading: SectionSkeleton },
);

const RunReviewSection = dynamic(() =>
  import("@/components/dashboard/sections/run-review-section").then(
    (module) => module.RunReviewSection,
  ),
  { loading: SectionSkeleton },
);

const PoliciesSection = dynamic(() =>
  import("@/components/dashboard/sections/policies-section").then(
    (module) => module.PoliciesSection,
  ),
  { loading: SectionSkeleton },
);

const TraceSection = dynamic(() =>
  import("@/components/dashboard/sections/trace-section").then(
    (module) => module.TraceSection,
  ),
  { loading: SectionSkeleton },
);

function SectionSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm shadow-primary/5">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-3 h-7 w-72 max-w-full" />
      <Skeleton className="mt-4 h-24 w-full" />
      <Skeleton className="mt-3 h-24 w-full" />
    </div>
  );
}

type SectionRendererProps = {
  activeSection: DashboardSection;
  goal: string;
  isGeneratingPlan: boolean;
  onApprove: (decisionId: string) => void;
  onGeneratePlan: () => void;
  onGoalChange: (goal: string) => void;
  onReject: (decisionId: string, note: string) => void;
  onResetGoalToScenario: () => void;
  onScenarioChange: (scenarioId: AgentPlannerScenarioId) => void;
  onSectionChange: (section: DashboardSection) => void;
  plannerResult: AgentPlannerResult;
  run: GatewayRun;
  scenarios: readonly AgentPlannerScenario[];
  selectedScenarioId: AgentPlannerScenarioId;
};

export function SectionRenderer({
  activeSection,
  goal,
  isGeneratingPlan,
  onApprove,
  onGeneratePlan,
  onGoalChange,
  onReject,
  onResetGoalToScenario,
  onScenarioChange,
  onSectionChange,
  plannerResult,
  run,
  scenarios,
  selectedScenarioId,
}: SectionRendererProps) {
  if (activeSection === "overview") {
    return (
      <OverviewSection
        metrics={run.metrics}
        onSectionChange={onSectionChange}
        plannerResult={plannerResult}
      />
    );
  }

  if (activeSection === "run-review") {
    return (
      <RunReviewSection
        goal={goal}
        isGenerating={isGeneratingPlan}
        onApprove={onApprove}
        onGeneratePlan={onGeneratePlan}
        onGoalChange={onGoalChange}
        onReject={onReject}
        onResetToSample={onResetGoalToScenario}
        onScenarioChange={onScenarioChange}
        onSectionChange={onSectionChange}
        plannerResult={plannerResult}
        run={run}
        scenarios={scenarios}
        selectedScenarioId={selectedScenarioId}
      />
    );
  }

  if (activeSection === "tools") {
    return <ToolsSection tools={run.registryItems} />;
  }

  if (activeSection === "policies") {
    return <PoliciesSection />;
  }

  return <TraceSection events={run.traceEvents} metrics={run.metrics} />;
}
