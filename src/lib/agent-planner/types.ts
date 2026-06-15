import type { PlannedToolCall } from "@/lib/types/agent";
import type { ToolDefinition } from "@/lib/types/tools";

export type AgentPlannerMode = "auto" | "openrouter" | "mock";

export type AgentPlannerProvider = "openrouter" | "mock";

export type AgentPlannerScenarioId =
  | "support-escalation"
  | "invoice-investigation"
  | "refund-review"
  | "destructive-request"
  | "mixed-risk-run";

export type AgentPlannerScenario = {
  id: AgentPlannerScenarioId;
  label: string;
  goal: string;
  summary: string;
  toolCalls: readonly Omit<PlannedToolCall, "id" | "sequence">[];
};

export type AgentPlannerInput = {
  availableTools: readonly ToolDefinition[];
  goal: string;
  mode?: AgentPlannerMode;
  scenarioId?: AgentPlannerScenarioId;
};

export type AgentPlannerMetadata = {
  fallbackUsed: boolean;
  message?: string;
  mode: AgentPlannerMode;
  model?: string;
  provider: AgentPlannerProvider;
  warning?: string;
};

export type AgentPlannerResult = {
  generatedAt: string;
  goal: string;
  metadata: AgentPlannerMetadata;
  scenarioId: AgentPlannerScenarioId;
  scenarioLabel: string;
  summary: string;
  toolCalls: PlannedToolCall[];
};

export type AgentPlanner = {
  generatePlan(input: AgentPlannerInput): Promise<AgentPlannerResult>;
};
