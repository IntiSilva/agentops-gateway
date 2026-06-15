import { Loader2, Play, RotateCcw } from "lucide-react";

import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type {
  AgentPlannerScenario,
  AgentPlannerScenarioId,
} from "@/lib/agent-planner/types";

type AgentGoalFormProps = {
  goal: string;
  isGenerating: boolean;
  onGoalChange: (goal: string) => void;
  onGeneratePlan: () => void;
  onResetToSample: () => void;
  onScenarioChange: (scenarioId: AgentPlannerScenarioId) => void;
  plannerLabel: string;
  scenarios: readonly AgentPlannerScenario[];
  selectedScenarioId: AgentPlannerScenarioId;
};

export function AgentGoalForm({
  goal,
  isGenerating,
  onGoalChange,
  onGeneratePlan,
  onResetToSample,
  onScenarioChange,
  plannerLabel,
  scenarios,
  selectedScenarioId,
}: AgentGoalFormProps) {
  return (
    <form
      className="rounded-xl border border-border bg-muted/45 p-3 shadow-sm shadow-primary/5"
      onSubmit={(event) => {
        event.preventDefault();
        onGeneratePlan();
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label
            htmlFor="agent-goal"
            className="font-heading text-sm font-semibold text-foreground"
          >
            User goal
          </label>
          <p className="mt-1 text-sm text-muted-foreground">
            The planner proposes tool calls only. Gateway policy still decides what can run.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone="info" showDot>
            {plannerLabel}
          </StatusBadge>
          <StatusBadge tone="neutral" showDot>
            Gateway decides policy
          </StatusBadge>
        </div>
      </div>

      <div className="mt-4 grid gap-2">
        <label
          htmlFor="planner-scenario"
          className="text-sm font-medium text-foreground"
        >
          Scenario
        </label>
        <Select
          value={selectedScenarioId}
          onValueChange={(value) =>
            onScenarioChange(value as AgentPlannerScenarioId)
          }
        >
          <SelectTrigger
            id="planner-scenario"
            className="h-9 w-full bg-card"
            aria-label="Select mock planner scenario"
          >
            <SelectValue placeholder="Choose a scenario" />
          </SelectTrigger>
          <SelectContent>
            {scenarios.map((scenario) => (
              <SelectItem key={scenario.id} value={scenario.id}>
                {scenario.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Textarea
        id="agent-goal"
        value={goal}
        onChange={(event) => onGoalChange(event.target.value)}
        className="mt-3 min-h-24 bg-card text-sm leading-6"
      />

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="bg-card"
          onClick={onResetToSample}
          disabled={isGenerating}
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset to sample
        </Button>
        <Button type="submit" size="sm" disabled={isGenerating}>
          {isGenerating ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Play className="size-3.5" aria-hidden="true" />
          )}
          {isGenerating ? "Generating plan" : "Generate plan"}
        </Button>
      </div>
    </form>
  );
}
