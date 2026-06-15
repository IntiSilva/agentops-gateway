export type ToolCategory =
  | "read"
  | "internal_write"
  | "external_side_effect"
  | "financial"
  | "destructive";

export type ToolRisk = "low" | "medium" | "high" | "blocked";

export type ToolPolicy =
  | "auto_allowed"
  | "approval_required"
  | "blocked";

export type ToolDefinition = {
  name: string;
  description: string;
  category: ToolCategory;
  inputSchemaSummary: string;
  owner: string;
};
